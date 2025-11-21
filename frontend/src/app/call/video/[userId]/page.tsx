'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Video, VideoOff, Mic, MicOff, PhoneOff, Monitor, Settings, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function VideoCallPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.userId as string;
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  
  const [user, setUser] = useState<any>(null);
  const [partner, setPartner] = useState<any>(null);
  const [callStatus, setCallStatus] = useState<'connecting' | 'connected' | 'ended'>('connecting');
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);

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
      // Cleanup
      endCall();
    };
  }, [router, userId]);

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
      // Get local media stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Simulate connection (in production, use WebRTC)
      setTimeout(() => {
        setCallStatus('connected');
      }, 2000);

    } catch (error) {
      console.error('Failed to initialize call:', error);
      alert('Kamera yoki mikrofonni ishga tushirib bo\'lmadi');
    }
  };

  const toggleVideo = () => {
    const stream = localVideoRef.current?.srcObject as MediaStream;
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    const stream = localVideoRef.current?.srcObject as MediaStream;
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    if (!screenSharing) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setScreenSharing(true);
      } catch (error) {
        console.error('Failed to share screen:', error);
      }
    } else {
      await initializeCall();
      setScreenSharing(false);
    }
  };

  const endCall = () => {
    const stream = localVideoRef.current?.srcObject as MediaStream;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setCallStatus('ended');
    router.push(`/chat/${userId}`);
  };

  return (
    <div className="fixed inset-0 bg-gray-900">
      {/* Remote Video (Full Screen) */}
      <div className="absolute inset-0">
        {callStatus === 'connected' ? (
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900">
            <div className="text-center">
              <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                {partner?.avatar ? (
                  <img
                    src={partner.avatar}
                    alt={partner.full_name}
                    className="w-32 h-32 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-6xl text-white">
                    {(partner?.full_name || 'U').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">
                {partner?.full_name || 'User'}
              </h2>
              <p className="text-white/70 text-lg">
                {callStatus === 'connecting' ? 'Ulanmoqda...' : 'Qo\'ng\'iroq tugadi'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Local Video (Small) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="absolute top-6 right-6 w-48 h-36 bg-gray-800 rounded-xl overflow-hidden shadow-2xl border-2 border-white/30"
      >
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />
        {!videoEnabled && (
          <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
            <VideoOff className="text-white" size={40} />
          </div>
        )}
      </motion.div>

      {/* Header */}
      <div className="absolute top-6 left-6 right-64">
        <div className="bg-black/50 backdrop-blur-md rounded-xl px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-white font-semibold">
              {callStatus === 'connecting' && 'Ulanmoqda...'}
              {callStatus === 'connected' && 'Qo\'ng\'iroqda'}
              {callStatus === 'ended' && 'Tugadi'}
            </span>
            <span className="text-white/70 ml-auto">
              {/* Timer could be added here */}
              00:00
            </span>
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <div className="bg-black/50 backdrop-blur-md rounded-2xl px-8 py-4 shadow-2xl">
          <div className="flex items-center gap-4">
            {/* Video Toggle */}
            <button
              onClick={toggleVideo}
              className={`p-4 rounded-xl transition ${
                videoEnabled
                  ? 'bg-white/20 hover:bg-white/30 text-white'
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
            >
              {videoEnabled ? <Video size={24} /> : <VideoOff size={24} />}
            </button>

            {/* Audio Toggle */}
            <button
              onClick={toggleAudio}
              className={`p-4 rounded-xl transition ${
                audioEnabled
                  ? 'bg-white/20 hover:bg-white/30 text-white'
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
            >
              {audioEnabled ? <Mic size={24} /> : <MicOff size={24} />}
            </button>

            {/* Screen Share */}
            <button
              onClick={toggleScreenShare}
              className={`p-4 rounded-xl transition ${
                screenSharing
                  ? 'bg-blue-500 hover:bg-blue-600 text-white'
                  : 'bg-white/20 hover:bg-white/30 text-white'
              }`}
            >
              <Monitor size={24} />
            </button>

            {/* End Call */}
            <button
              onClick={endCall}
              className="p-4 bg-red-500 hover:bg-red-600 rounded-xl text-white transition"
            >
              <PhoneOff size={24} />
            </button>

            {/* Chat */}
            <button
              onClick={() => router.push(`/chat/${userId}`)}
              className="p-4 bg-white/20 hover:bg-white/30 rounded-xl text-white transition"
            >
              <MessageCircle size={24} />
            </button>

            {/* Settings */}
            <button className="p-4 bg-white/20 hover:bg-white/30 rounded-xl text-white transition">
              <Settings size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* Info Message */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-yellow-500/90 backdrop-blur-md rounded-xl px-6 py-3 shadow-lg">
        <p className="text-sm text-yellow-900 font-semibold">
          💡 WebRTC integratsiyasi keyingi versiyada qo'shiladi
        </p>
      </div>
    </div>
  );
}

