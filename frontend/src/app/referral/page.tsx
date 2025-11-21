'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardNavbar from '@/components/DashboardNavbar';
import { motion } from 'framer-motion';
import { Copy, Check, Users, Gift } from 'lucide-react';

export default function ReferralPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [referralData, setReferralData] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }

    fetchReferralData();
  }, [router]);

  const fetchReferralData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://127.0.0.1:8000/api/gamification/referral/my-code/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setReferralData(data);
    } catch (error) {
      console.error('Failed to fetch referral data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (referralData?.referral_code) {
      const referralUrl = `${window.location.origin}/register?ref=${referralData.referral_code}`;
      navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-2xl font-bold text-green-600">Yuklanmoqda...</div>
      </div>
    );
  }

  const referralUrl = referralData?.referral_code 
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}/register?ref=${referralData.referral_code}`
    : '';

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <DashboardNavbar />

      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🤝 Do'stlarni Taklif Qiling
          </h1>
          <p className="text-gray-600 text-lg">
            Do'stlaringizni Swapskil'ga taklif qiling va kredit yutib oling!
          </p>
        </div>

        {/* Reward Info */}
        <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl shadow-xl p-8 text-white mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-center">
              <div className="text-6xl mb-2">💎</div>
              <div className="text-4xl font-bold mb-1">+10</div>
              <div className="text-green-100">Siz uchun</div>
            </div>
            <div className="text-center">
              <div className="text-6xl mb-2">💝</div>
              <div className="text-4xl font-bold mb-1">+5</div>
              <div className="text-green-100">Do'stingiz uchun</div>
            </div>
          </div>
          <div className="text-center mt-6 text-green-100">
            Do'stingiz ro'yxatdan o'tib, birinchi swapni tugatsagach mukofot beriladi!
          </div>
        </div>

        {/* Stats */}
        {referralData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <div className="flex items-center justify-center text-3xl mb-2">
                <Users className="text-blue-600" size={32} />
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">{referralData.completed_referrals}</div>
                <div className="text-gray-600">Muvaffaqiyatli taklif</div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <div className="flex items-center justify-center text-3xl mb-2">
                <Gift className="text-green-600" size={32} />
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">{referralData.total_credits_earned} 💎</div>
                <div className="text-gray-600">Yutilgan kredit</div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <div className="flex items-center justify-center text-3xl mb-2">
                <Users className="text-purple-600" size={32} />
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">{referralData.total_referrals}</div>
                <div className="text-gray-600">Jami taklif</div>
              </div>
            </div>
          </div>
        )}

        {/* Referral Code Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Sizning Referral Kodingiz
          </h2>

          {/* Referral Code Display */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 mb-6 border-2 border-blue-200">
            <div className="text-center mb-4">
              <div className="text-sm text-gray-600 mb-2">Referral Kodi:</div>
              <div className="text-4xl font-bold text-blue-600 tracking-wider mb-4">
                {referralData?.referral_code}
              </div>
            </div>

            <div className="text-center mb-4">
              <div className="text-sm text-gray-600 mb-2">Referral Havolasi:</div>
              <div className="bg-white rounded-lg p-3 border border-gray-200 break-all text-sm text-gray-700">
                {referralUrl}
              </div>
            </div>

            <button
              onClick={handleCopy}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 rounded-xl font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
            >
              {copied ? (
                <>
                  <Check size={20} />
                  Nusxalandi!
                </>
              ) : (
                <>
                  <Copy size={20} />
                  Havolani Nusxalash
                </>
              )}
            </button>
          </div>

          {/* How It Works */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-gray-800">Qanday ishlaydi?</h3>
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                  1
                </div>
                <div>
                  <div className="font-semibold text-gray-800">Havolani Ulashing</div>
                  <div className="text-sm text-gray-600">Do'stlaringizga referral havolangizni yuboring</div>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                  2
                </div>
                <div>
                  <div className="font-semibold text-gray-800">Ro'yxatdan O'tish</div>
                  <div className="text-sm text-gray-600">Do'stingiz havolangiz orqali ro'yxatdan o'tadi</div>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                  3
                </div>
                <div>
                  <div className="font-semibold text-gray-800">Mukofot Oling</div>
                  <div className="text-sm text-gray-600">Do'stingiz birinchi swapni tugatgach, siz 10 💎, u 5 💎 oladi!</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Referral History */}
        {referralData?.referrals && referralData.referrals.length > 0 && (
          <div className="mt-8 bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Taklif Tarixi
            </h2>
            <div className="space-y-3">
              {referralData.referrals.map((ref: any) => (
                <div
                  key={ref.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div>
                    <div className="font-semibold text-gray-800">{ref.referred_user_name}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(ref.created_at).toLocaleDateString('uz-UZ')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${ref.status === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                      {ref.status_display}
                    </div>
                    {ref.status === 'completed' && (
                      <div className="text-sm text-gray-600">+{ref.credits_earned} 💎</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

