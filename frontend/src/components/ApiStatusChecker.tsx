'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function ApiStatusChecker() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const checkApi = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const response = await fetch(`${API_URL}/api/auth/register/`, {
          method: 'OPTIONS',
        });
        
        if (response.ok) {
          setStatus('connected');
          setMessage(`Backend ulanish: ${API_URL} ✅`);
        } else {
          setStatus('error');
          setMessage(`Backend javob bermadi (${response.status})`);
        }
      } catch (error: any) {
        setStatus('error');
        setMessage(`Backend'ga ulanib bo'lmadi: ${error.message}`);
      }
    };

    checkApi();
  }, []);

  if (status === 'checking') {
    return (
      <div className="fixed bottom-4 right-4 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 shadow-lg flex items-center space-x-2">
        <AlertCircle className="h-5 w-5 text-yellow-600 animate-pulse" />
        <span className="text-sm text-yellow-800">Backend tekshirilmoqda...</span>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="fixed bottom-4 right-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 shadow-lg max-w-md">
        <div className="flex items-start space-x-2">
          <XCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">Backend xatolik</p>
            <p className="text-xs text-red-600 mt-1">{message}</p>
            <p className="text-xs text-red-500 mt-2">
              Backend serverni ishga tushiring:
              <br />
              <code className="bg-red-100 px-2 py-1 rounded mt-1 block">
                cd backend && python manage.py runserver
              </code>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 shadow-lg flex items-center space-x-2">
      <CheckCircle className="h-5 w-5 text-green-600" />
      <span className="text-sm text-green-800">{message}</span>
    </div>
  );
}

