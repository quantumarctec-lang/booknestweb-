import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Crown, Check, X, Zap, Building2, FileText, Bed } from 'lucide-react';
import { PLAN_LIMITS } from '../utils/planLimits';
import type { User } from '../types';

interface PremiumProps {
  user: User;
  onUpgrade: () => void;
}

export default function Premium({ user, onUpgrade }: PremiumProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);

    try {
      // Initialize Razorpay payment
      const options = {
        key: 'YOUR_RAZORPAY_KEY_ID', // Replace with your Razorpay Key ID
        amount: PLAN_LIMITS.premium.price * 100, // Amount in paise (299 * 100)
        currency: 'INR',
        name: 'BookNest',
        description: 'Premium Plan - Monthly Subscription',
        image: '/logo.png', // Your logo
        handler: function (response: any) {
          // Payment successful
          console.log('Payment successful:', response);
          
          // Update user plan to premium
          const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
          const updatedUser = { ...currentUser, plan: 'premium' };
          localStorage.setItem('user', JSON.stringify(updatedUser));
          
          alert('🎉 Welcome to Premium! Your account has been upgraded.');
          onUpgrade();
          navigate('/');
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: '#2563eb',
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        }
      };

      // @ts-ignore - Razorpay is loaded via script tag
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      console.error('Payment error:', err);
      alert('Failed to initialize payment. Please try again.');
      setLoading(false);
    }
  };

  const freePlan = PLAN_LIMITS.free;
  const premiumPlan = PLAN_LIMITS.premium;

  const features = [
    {
      name: 'Properties',
      free: freePlan.properties,
      premium: premiumPlan.properties,
      icon: Building2,
    },
    {
      name: 'Rooms',
      free: freePlan.rooms,
      premium: premiumPlan.rooms,
      icon: Bed,
    },
    {
      name: 'Invoice Generation',
      free: `${freePlan.invoices} invoices`,
      premium: 'Unlimited',
      icon: FileText,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center mb-4">
          <Crown className="w-12 h-12 text-yellow-500" />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Upgrade to Premium
        </h1>
        <p className="text-xl text-gray-600">
          Unlock unlimited potential for your hotel business
        </p>
      </div>

      {/* Current Plan Badge */}
      {user.plan === 'premium' ? (
        <div className="mb-8 bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-6 text-center">
          <div className="flex items-center justify-center space-x-2 text-yellow-800">
            <Crown className="w-6 h-6" />
            <span className="text-lg font-semibold">You're already on Premium! 🎉</span>
          </div>
        </div>
      ) : null}

      {/* Plan Comparison */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Free Plan */}
        <div className="card border-2 border-gray-200">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Free Plan</h2>
            <div className="text-4xl font-bold text-gray-900 mb-1">₹0</div>
            <div className="text-gray-600">Forever</div>
          </div>

          <ul className="space-y-4 mb-6">
            {features.map((feature) => (
              <li key={feature.name} className="flex items-start space-x-3">
                <feature.icon className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <span className="text-gray-700">{feature.name}:</span>
                  <span className="ml-2 font-semibold text-gray-900">{feature.free}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="text-center">
            {user.plan === 'free' ? (
              <div className="bg-gray-100 text-gray-700 font-medium py-2 px-4 rounded-lg">
                Current Plan
              </div>
            ) : null}
          </div>
        </div>

        {/* Premium Plan */}
        <div className="card border-2 border-primary-500 relative overflow-hidden">
          {/* Popular Badge */}
          <div className="absolute top-0 right-0 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
            POPULAR
          </div>

          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center justify-center space-x-2">
              <Crown className="w-6 h-6 text-yellow-500" />
              <span>Premium Plan</span>
            </h2>
            <div className="text-4xl font-bold text-primary-600 mb-1">₹299</div>
            <div className="text-gray-600">Per month</div>
          </div>

          <ul className="space-y-4 mb-6">
            {features.map((feature) => (
              <li key={feature.name} className="flex items-start space-x-3">
                <feature.icon className="w-5 h-5 text-primary-600 mt-0.5" />
                <div>
                  <span className="text-gray-700">{feature.name}:</span>
                  <span className="ml-2 font-semibold text-primary-600">{feature.premium}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="text-center">
            {user.plan === 'premium' ? (
              <div className="bg-primary-100 text-primary-700 font-medium py-3 px-4 rounded-lg flex items-center justify-center space-x-2">
                <Check className="w-5 h-5" />
                <span>Current Plan</span>
              </div>
            ) : (
              <button
                onClick={handleUpgrade}
                disabled={loading}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    <span>Upgrade Now</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Feature Comparison Table */}
      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Detailed Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">Feature</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-900">Free</th>
                <th className="text-center py-3 px-4 font-semibold text-primary-600">Premium</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-3 px-4">Properties</td>
                <td className="text-center py-3 px-4">{freePlan.properties}</td>
                <td className="text-center py-3 px-4 text-primary-600 font-semibold">{premiumPlan.properties}</td>
              </tr>
              <tr className="border-b">
                <td className="py-3 px-4">Rooms per Property</td>
                <td className="text-center py-3 px-4">{freePlan.rooms}</td>
                <td className="text-center py-3 px-4 text-primary-600 font-semibold">{premiumPlan.rooms}</td>
              </tr>
              <tr className="border-b">
                <td className="py-3 px-4">Invoice Generation</td>
                <td className="text-center py-3 px-4">{freePlan.invoices} invoices</td>
                <td className="text-center py-3 px-4 text-primary-600 font-semibold">Unlimited</td>
              </tr>
              <tr className="border-b">
                <td className="py-3 px-4">Calendar View</td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-600 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-600 mx-auto" /></td>
              </tr>
              <tr className="border-b">
                <td className="py-3 px-4">PDF Invoice Download</td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-600 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-600 mx-auto" /></td>
              </tr>
              <tr className="border-b">
                <td className="py-3 px-4">WhatsApp Sharing</td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-600 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-600 mx-auto" /></td>
              </tr>
              <tr>
                <td className="py-3 px-4">Priority Support</td>
                <td className="text-center py-3 px-4"><X className="w-5 h-5 text-red-500 mx-auto" /></td>
                <td className="text-center py-3 px-4"><Check className="w-5 h-5 text-green-600 mx-auto" /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Info */}
      <div className="mt-8 text-center text-sm text-gray-600">
        <p>💳 Secure payment powered by Razorpay</p>
        <p className="mt-2">Cancel anytime. No hidden fees.</p>
      </div>
    </div>
  );
}
