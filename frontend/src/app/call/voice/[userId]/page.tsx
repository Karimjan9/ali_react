'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Mic, MicOff, PhoneOff, Volume2, VolumeX, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function VoiceCallPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.userId as string;
  
  const audioRef = useRef<HTMLAudioElement>(null);
  
  const [user, setUser] = useState<any>(null);
  const [partner, setPartner] = useState<any>(null);
  const [callStatus, setCallStatus] = useState<'connecting' | 'connected' | 'ended'>('connecting');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [duration, setDuration] = useState(0);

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

    fetchPartnerInfo();
    initializeCall();

    return () => {
      endCall();
    };
  }, [router, userId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (callStatus === 'connected') {
      interval = setInterval(() => {
        setDuration(d => d + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callStatus]);

  const fetchPartnerInfo = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://127.0.0.1:8000/api/auth/users/${userId}/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setPartner(data);
    } catch (error) {
      console.error('Failed to fetch partner info:', error);
    }
  };

  const initializeCall = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Simulate connection
      setTimeout(() => {
        setCallStatus('connected');
      }, 2000);

    } catch (error) {
      console.error('Failed to initialize call:', error);
      alert('Mikrofonni ishga tushirib bo\'lmadi');
    }
  };

  const toggleAudio = () => {
    setAudioEnabled(!audioEnabled);
  };

  const toggleSpeaker = () => {
    setSpeakerEnabled(!speakerEnabled);
  };

  const endCall = () => {
    setCallStatus('ended');
    router.push(`/chat/${userId}`);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900">
      <div className="absolute inset-0 bg-black/30"></div>
      
      {/* Content */}
      <div className="relative h-full flex flex-col items-center justify-center p-6">
        {/* Partner Info */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center mb-12"
        >
          {/* Avatar */}
          <motion.div
            animate={{ 
              scale: callStatus === 'connected' ? [1, 1.05, 1] : 1,
            }}
            transition={{
              duration: 2,
              repeat: callStatus === 'connected' ? Infinity : 0,
              ease: "easeInOut"
            }}
            className="mb-8"
          >
            <div className="relative inline-block">
              {partner?.avatar ? (
                <img
                  src={partner.avatar}
                  alt={partner.full_name}
                  className="w-40 h-40 rounded-full object-cover border-8 border-white/30 shadow-2xl"
                />
              ) : (
                <div className="w-40 h-40 rounded-full bg-white/20 flex items-center justify-center border-8 border-white/30 shadow-2xl">
                  <span className="text-7xl text-white font-bold">
                    {(partner?.full_name || 'U').charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              
              {/* Status Indicator */}
              {callStatus === 'connected' && (
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full border-4 border-white shadow-lg"></div>
              )}
            </div>
          </motion.div>

          {/* Name */}
          <h2 className="text-4xl font-bold text-white mb-3">
            {partner?.full_name || 'User'}
          </h2>

          {/* Status */}
          <p className="text-2xl text-white/80 mb-2">
            {callStatus === 'connecting' && 'Ulanmoqda...'}
            {callStatus === 'connected' && 'Qo\'ng\'iroqda'}
            {callStatus === 'ended' && 'Qo\'ng\'iroq tugadi'}
          </p>

          {/* Duration */}
          {callStatus === 'connected' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-5xl font-bold text-white mt-6"
            >
              {formatDuration(duration)}
            </motion.div>
          )}
        </motion.div>

        {/* Control Buttons */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-black/30 backdrop-blur-md rounded-3xl px-8 py-6 shadow-2xl"
        >
          <div className="flex items-center gap-6">
            {/* Audio Toggle */}
            <button
              onClick={toggleAudio}
              className={`p-6 rounded-2xl transition ${
                audioEnabled
                  ? 'bg-white/20 hover:bg-white/30 text-white'
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
            >
              {audioEnabled ? <Mic size={32} /> : <MicOff size={32} />}
            </button>

            {/* End Call */}
            <button
              onClick={endCall}
              className="p-6 bg-red-500 hover:bg-red-600 rounded-2xl text-white transition transform hover:scale-110"
            >
              <PhoneOff size={32} />
            </button>

            {/* Speaker Toggle */}
            <button
              onClick={toggleSpeaker}
              className={`p-6 rounded-2xl transition ${
                speakerEnabled
                  ? 'bg-white/20 hover:bg-white/30 text-white'
                  : 'bg-gray-500 hover:bg-gray-600 text-white'
              }`}
            >
              {speakerEnabled ? <Volume2 size={32} /> : <VolumeX size={32} />}
            </button>

            {/* Chat */}
            <button
              onClick={() => router.push(`/chat/${userId}`)}
              className="p-6 bg-white/20 hover:bg-white/30 rounded-2xl text-white transition"
            >
              <MessageCircle size={32} />
            </button>
          </div>
        </motion.div>

        {/* Info Message */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-yellow-500/90 backdrop-blur-md rounded-xl px-6 py-3 shadow-lg">
          <p className="text-sm text-yellow-900 font-semibold">
            💡 Audio qo'ng'iroq - WebRTC integratsiyasi keyingi versiyada
          </p>
        </div>
      </div>
    </div>
  );
}

