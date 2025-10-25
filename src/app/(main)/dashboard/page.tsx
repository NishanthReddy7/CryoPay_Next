"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bell, Search, ArrowUp, ArrowDown, ArrowUpRight, ArrowDownLeft, Copy, ArrowRightLeft } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react"; // Import useSession
import React from 'react'; // Import React

// Mock data - replace with API calls later
const transactions = [
  { type: 'Sent', to: 'E-Shop', date: 'Oct 13, 2025 at 8:30 PM', amountUSD: -50.00, amountETH: -0.016, status: 'Completed' },
  { type: 'Received', from: '0x123...456', date: 'Oct 12, 2025 at 2:15 PM', amountUSD: 100.00, amountETH: 0.032, status: 'Completed' },
  { type: 'Sent', to: 'Jane Doe', date: 'Oct 11, 2025 at 9:00 AM', amountUSD: -25.00, amountETH: -0.008, status: 'Completed' },
  { type: 'Pending', to: 'Coffee Shop', date: 'Oct 10, 2025 at 12:45 PM', amountUSD: -5.00, amountETH: -0.0016, status: 'Pending' },
];

// Helper functions (could be moved to utils)
const getStatusClass = (status: string): string => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Failed': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
};
const getTransactionIcon = (type: string): React.ReactNode => {
    switch (type) {
      case 'Sent': return <ArrowUpRight className="h-5 w-5 text-red-500" />;
      case 'Received': return <ArrowDownLeft className="h-5 w-5 text-green-500" />;
      default: return <ArrowRightLeft className="h-5 w-5 text-slate-500" />; // Default or Pending
    }
};

export default function DashboardPage() {
   const { data: session } = useSession(); // Get session data
   const userFirstName = session?.user?.name || 'User'; // Get user's first name
   const userWalletAddress = '0xABC...DEF'; // Placeholder - fetch from API/Context later

   // Placeholder state - replace with actual API calls
   const userBalanceUSD = 1234.56;
   const userBalanceETH = 0.41;
   const isNonCustodial = false; // Determine this based on user profile/login method later

  return (
      <> {/* Use Fragment because layout handles the main div */}
        <header className="h-16 flex items-center justify-between border-b border-slate-200 px-8 sticky top-0 bg-white z-30">
          {/* Welcome message */}
          <h1 className="text-2xl font-bold">Welcome back, {userFirstName}!</h1>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input placeholder="Search..." className="pl-10 w-64" />
            </div>
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5" />
            </Button>
          </div>
        </header>

        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="col-span-1 md:col-span-2">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-slate-500">CURRENT BALANCE</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold">${userBalanceUSD.toLocaleString()}</p>
                <p className="text-slate-500">~ {userBalanceETH} ETH</p>
                {isNonCustodial && (
                  <div className="flex items-center text-sm text-slate-500 mt-2">
                    <span>Connected: {userWalletAddress}</span>
                    <button onClick={() => navigator.clipboard.writeText(userWalletAddress)} className="ml-2 hover:text-slate-800"><Copy className="h-4 w-4" /></button>
                  </div>
                )}
                 {!isNonCustodial && ( // Show custodial address
                    <div className="flex items-center text-sm text-slate-500 mt-2">
                       <span>Your Address: {userWalletAddress}</span>
                       <button onClick={() => navigator.clipboard.writeText(userWalletAddress)} className="ml-2 hover:text-slate-800"><Copy className="h-4 w-4" /></button>
                    </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-slate-500">QUICK ACTIONS</CardTitle>
              </CardHeader>
              <CardContent className="flex gap-4">
                <Button className="w-full" disabled> {/* Disabled for MVP */}
                  <ArrowUp className="mr-2 h-4 w-4" /> Send
                </Button>
                <Button variant="secondary" className="w-full" disabled> {/* Disabled for MVP */}
                  <ArrowDown className="mr-2 h-4 w-4" /> Receive
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Activity</CardTitle>
              <Link href="#" className="text-sm font-medium text-slate-600 hover:text-slate-900">View All</Link> {/* Link to future full history page */}
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Details</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-center w-[100px]">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((tx, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                            <span className="p-2 bg-slate-100 rounded-full flex-shrink-0">
                                {getTransactionIcon(tx.type)}
                            </span>
                            <div>
                                <div className="font-medium">{tx.type === 'Sent' ? `To ${tx.to}` : `From ${tx.from}`}</div>
                                <div className="text-sm text-slate-500">{tx.date}</div>
                            </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className={`font-medium ${tx.amountUSD > 0 ? 'text-green-600' : 'text-slate-800'}`}>
                          {tx.amountUSD.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                        </div>
                        <div className="text-sm text-slate-500">~ {Math.abs(tx.amountETH)} ETH</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(tx.status)}`}>
                          {tx.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
               {transactions.length === 0 && (
                   <p className="text-center text-slate-500 py-8">No recent transactions.</p>
               )}
            </CardContent>
          </Card>
        </div>
      </>
  );
}
