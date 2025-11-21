'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Video, VideoOff, Mic, MicOff, Phone, PhoneOff, User, Users, Grid3x3, Maximize2, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

interface Participant {
  id: number;
  name: string;
  avatar?: string;
  isVideoOn: boolean;
  isAudioOn: boolean;
  stream?: MediaStream;
}

export default function CallPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const userId = params.userId as string;
  const callType = searchParams.get('type') || 'video';
  const participantCount = parseInt(searchParams.get('participants') || '2');
  const isGroup = participantCount > 2;
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRefs = Array(8).fill(null).map(() => useRef<HTMLVideoElement>(null));
  
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isVideoOn, setIsVideoOn] = useState(callType === 'video');
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [callStarted, setCallStarted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'speaker'>('grid');
  const [showSettings, setShowSettings] = useState(false);
  
  // Generate participants based on count
  const generateParticipants = (count: number): Participant[] => {
    const baseParticipants = [
      { id: 1, name: 'You', isVideoOn: true, isAudioOn: true },
      { id: 2, name: 'Baxadev Admin', avatar: '', isVideoOn: true, isAudioOn: true },
      { id: 3, name: 'Alisher K.', isVideoOn: true, isAudioOn: true },
      { id: 4, name: 'Madina T.', isVideoOn: false, isAudioOn: true },
      { id: 5, name: 'Shohruh A.', isVideoOn: true, isAudioOn: false },
      { id: 6, name: 'Dilnoza S.', isVideoOn: true, isAudioOn: true },
      { id: 7, name: 'Rustam B.', isVideoOn: false, isAudioOn: true },
      { id: 8, name: 'Zarina N.', isVideoOn: true, isAudioOn: true },
      { id: 9, name: 'Akmal J.', isVideoOn: true, isAudioOn: false }
    ];
    
    return baseParticipants.slice(0, count);
  };
  
  const [participants, setParticipants] = useState<Participant[]>(generateParticipants(participantCount));

  useEffect(() => {
    startCall();
    return () => stopCall();
  }, []);

  useEffect(() => {
    if (callStarted) {
      const interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [callStarted]);

  const startCall = async () => {
    try {
      console.log('[Call] Starting call, type:', callType, 'participants:', participantCount);
      
      const constraints = {
        video: callType === 'video' ? {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        } : false,
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setLocalStream(stream);

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Simulate remote participants (demo)
      if (isGroup) {
        remoteVideoRefs.forEach((ref, index) => {
          if (ref.current && stream && participants[index + 1]?.isVideoOn) {
            ref.current.srcObject = stream;
          }
        });
      } else {
        if (remoteVideoRefs[0].current && stream) {
          remoteVideoRefs[0].current.srcObject = stream;
        }
      }

      setCallStarted(true);
      console.log('[Call] ✅ Media stream started');

    } catch (err: any) {
      console.error('[Call] ❌ Media access error:', err);
      let errorMsg = 'Kamera yoki mikrofonga kirish imkonsiz!';
      
      if (err.name === 'NotAllowedError') {
        errorMsg = '⚠️ Kamera/mikrofon ruxsati rad etildi!';
      } else if (err.name === 'NotFoundError') {
        errorMsg = '❌ Kamera yoki mikrofon topilmadi!';
      } else if (err.name === 'NotReadableError') {
        errorMsg = '❌ Kamera yoki mikrofon band!';
      }
      
      setError(errorMsg);
      alert(errorMsg);
    }
  };

  const stopCall = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    remoteVideoRefs.forEach(ref => {
      if (ref.current) ref.current.srcObject = null;
    });
    setLocalStream(null);
    setCallStarted(false);
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOn(videoTrack.enabled);
        setParticipants(prev => prev.map((p, i) => 
          i === 0 ? { ...p, isVideoOn: videoTrack.enabled } : p
        ));
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioOn(audioTrack.enabled);
        setParticipants(prev => prev.map((p, i) => 
          i === 0 ? { ...p, isAudioOn: audioTrack.enabled } : p
        ));
      }
    }
  };

  const endCall = () => {
    stopCall();
    window.close();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Determine grid layout based on participant count
  const getGridCols = () => {
    if (participantCount <= 2) return 'grid-cols-1';
    if (participantCount <= 4) return 'grid-cols-2';
    if (participantCount <= 9) return 'grid-cols-3';
    return 'grid-cols-4';
  };

  // Get gradient color for participant
  const getParticipantGradient = (index: number) => {
    const gradients = [
      'from-gray-800 to-gray-900',
      'from-indigo-800 to-purple-900',
      'from-green-800 to-emerald-900',
      'from-orange-800 to-red-900',
      'from-blue-800 to-cyan-900',
      'from-pink-800 to-rose-900',
      'from-yellow-800 to-amber-900',
      'from-teal-800 to-green-900',
      'from-violet-800 to-purple-900'
    ];
    return gradients[index % gradients.length];
  };

  const getAvatarGradient = (index: number) => {
    const gradients = [
      'from-blue-500 to-purple-600',
      'from-pink-500 to-red-600',
      'from-green-500 to-emerald-600',
      'from-orange-500 to-red-600',
      'from-blue-500 to-cyan-600',
      'from-pink-500 to-rose-600',
      'from-yellow-500 to-amber-600',
      'from-teal-500 to-green-600',
      'from-violet-500 to-purple-600'
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 flex flex-col">
      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-black/40 backdrop-blur-md px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-white" />
              <span className="text-white font-semibold text-sm">
                {isGroup ? `${participants.length} ishtirokchi` : participants[1]?.name || 'Partner'}
              </span>
            </div>
            <span className="text-white/70 text-sm">•</span>
            <span className="text-white/90 text-sm font-mono">
              {callStarted ? formatDuration(callDuration) : '00:00'}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {isGroup && (
              <button
                onClick={() => setViewMode(viewMode === 'grid' ? 'speaker' : 'grid')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  viewMode === 'grid' 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Grid3x3 className="w-4 h-4 inline mr-1" />
                {viewMode === 'grid' ? 'Grid' : 'Speaker'}
              </button>
            )}
            
            <div className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-semibold">
              {participantCount <= 4 ? '2x2' : '3x3'} Grid
            </div>
          </div>
        </div>
      </div>

      {/* Main video area */}
      <div className="flex-1 p-4 pt-20 pb-24">
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-red-500/20 border-2 border-red-500 rounded-2xl p-8 max-w-md text-center">
              <div className="text-6xl mb-4">⚠️</div>
              <p className="text-white text-lg mb-4">{error}</p>
              <button
                onClick={endCall}
                className="px-6 py-3 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition"
              >
                Yopish
              </button>
            </div>
          </div>
        ) : isGroup ? (
          /* GROUP CALL - Grid layout */
          <div className={`h-full grid ${getGridCols()} gap-3 max-w-7xl mx-auto`}>
            {participants.map((participant, index) => (
              <motion.div
                key={participant.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`relative rounded-2xl overflow-hidden shadow-2xl border-2 border-white/10 bg-gradient-to-br ${getParticipantGradient(index)}`}
              >
                {participant.isVideoOn && callType === 'video' ? (
                  <video
                    ref={index === 0 ? localVideoRef : remoteVideoRefs[index - 1]}
                    autoPlay
                    playsInline
                    muted={index === 0}
                    className={`w-full h-full object-cover ${index === 0 ? 'transform scale-x-[-1]' : ''}`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className={`w-24 h-24 md:w-32 md:h-32 rounded-full flex items-center justify-center text-white text-4xl md:text-5xl font-bold shadow-2xl bg-gradient-to-br ${getAvatarGradient(index)}`}>
                      {participant.name.charAt(0).toUpperCase()}
                    </div>
                  </div>
                )}
                
                {/* Name tag */}
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg flex items-center gap-2">
                  <span className="text-white font-semibold text-sm">{participant.name}</span>
                  {!participant.isAudioOn && (
                    <MicOff className="w-4 h-4 text-red-400" />
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* 1-ON-1 CALL - Full screen + PiP */
          <>
            {/* Remote video (full screen) */}
            <div className="absolute inset-0 bg-black flex items-center justify-center">
              {participants[1].isVideoOn && callType === 'video' ? (
                <video
                  ref={remoteVideoRefs[0]}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center">
                  <div className="w-64 h-64 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center text-white text-9xl font-bold shadow-2xl mb-8">
                    {participants[1]?.name.charAt(0).toUpperCase()}
                  </div>
                  <h2 className="text-white text-4xl font-bold mb-3">{participants[1]?.name}</h2>
                  <p className="text-white/70 text-2xl">{formatDuration(callDuration)}</p>
                </div>
              )}
              
              {/* Remote name tag */}
              <div className="absolute bottom-28 left-6 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-xl flex items-center gap-2">
                <span className="text-white font-semibold text-lg">{participants[1]?.name}</span>
                {!participants[1]?.isAudioOn && (
                  <MicOff className="w-5 h-5 text-red-400" />
                )}
              </div>
            </div>

            {/* Local video (Picture-in-Picture) */}
            {callType === 'video' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute top-24 right-6 w-80 h-60 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20 z-40"
              >
                {isVideoOn ? (
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform scale-x-[-1]"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                    <div className="text-center">
                      <VideoOff className="w-16 h-16 text-white/50 mx-auto mb-3" />
                      <p className="text-white/70 text-sm">Video o'chiq</p>
                    </div>
                  </div>
                )}
                
                {/* Local name tag */}
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg flex items-center gap-2">
                  <span className="text-white font-semibold text-sm">You</span>
                  {!isAudioOn && (
                    <MicOff className="w-4 h-4 text-red-400" />
                  )}
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>

      {/* Bottom controls - Zoom style */}
      <div className="absolute bottom-0 left-0 right-0 z-50 bg-black/40 backdrop-blur-md px-4 py-4">
        <div className="flex items-center justify-center gap-3 max-w-2xl mx-auto">
          {/* Video toggle */}
          {callType === 'video' && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={toggleVideo}
              className={`relative p-4 rounded-xl transition-all shadow-lg ${
                isVideoOn 
                  ? 'bg-white/20 hover:bg-white/30 text-white' 
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
              title={isVideoOn ? 'Videoni o\'chirish' : 'Videoni yoqish'}
            >
              {isVideoOn ? <Video size={22} strokeWidth={2.5} /> : <VideoOff size={22} strokeWidth={2.5} />}
              <span className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-white text-xs whitespace-nowrap">
                Video
              </span>
            </motion.button>
          )}

          {/* Audio toggle */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={toggleAudio}
            className={`relative p-4 rounded-xl transition-all shadow-lg ${
              isAudioOn 
                ? 'bg-white/20 hover:bg-white/30 text-white' 
                : 'bg-red-500 hover:bg-red-600 text-white'
            }`}
            title={isAudioOn ? 'Mikrofoni o\'chirish' : 'Mikrofoni yoqish'}
          >
            {isAudioOn ? <Mic size={22} strokeWidth={2.5} /> : <MicOff size={22} strokeWidth={2.5} />}
            <span className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-white text-xs whitespace-nowrap">
              Mikrofon
            </span>
          </motion.button>

          {/* End call */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={endCall}
            className="relative p-5 bg-red-500 hover:bg-red-600 rounded-xl transition-all shadow-2xl text-white"
            title="Qo'ng'iroqni tugatish"
          >
            <PhoneOff size={24} strokeWidth={2.5} />
            <span className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-white text-xs whitespace-nowrap">
              Chiqish
            </span>
          </motion.button>
        </div>
      </div>

      {/* Demo notice - Compact */}
      <div className="absolute top-16 left-4 bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-3 max-w-xs backdrop-blur-sm">
        <p className="text-yellow-200 text-xs">
          <strong>🎭 Demo:</strong> {isGroup ? `${participants.length} kishilik ${participantCount <= 4 ? '2x2' : '3x3'} grid` : '1-on-1 video call'}. 
          Real P2P uchun WebRTC signaling kerak.
        </p>
      </div>
    </div>
  );
}
