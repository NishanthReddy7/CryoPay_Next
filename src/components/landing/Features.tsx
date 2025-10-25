import { Wallet, QrCode, Zap } from 'lucide-react';
import React from 'react'; // Import React for ReactNode type

interface FeatureCardProps {
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, children }) => (
  <div className="p-8 bg-slate-50 rounded-lg text-left">
    <div className="inline-block p-3 bg-slate-200 text-slate-800 rounded-lg mb-4">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
    <p className="text-slate-600">{children}</p>
  </div>
);

const Features = () => {
  return (
    <section id="features" className="py-24 bg-white">
      <div className="container mx-auto px-6 text-center">
        <h2 className="text-4xl font-bold tracking-tighter mb-16 text-slate-900">
          Why Choose CryoPay?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard icon={<Wallet size={24} />} title="You're in Control.">
            Choose between a simple custodial account or connect your own non-custodial wallet. The power is yours.
          </FeatureCard>
          <FeatureCard icon={<QrCode size={24} />} title="Pay Your Way.">
            Accept crypto payments easily through familiar checkout flows or simple QR codes.
          </FeatureCard>
          <FeatureCard icon={<Zap size={24} />} title="Fast and Simple.">
            Leveraging modern tech for quick settlements and a user experience designed for everyone.
          </FeatureCard>
        </div>
      </div>
    </section>
  );
};

export default Features;
