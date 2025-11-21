'use client';

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface Skill {
  id: number;
  name: string;
  level: string;
  ai_score: number;
  avg_rating: number;
}

interface SkillRadarChartProps {
  skills: Skill[];
  type?: 'score' | 'rating';
  title?: string;
}

const levelToScore = (level: string): number => {
  const scores = {
    'beginner': 25,
    'intermediate': 50,
    'advanced': 75,
    'expert': 100
  };
  return scores[level as keyof typeof scores] || 50;
};

export default function SkillRadarChart({ skills, type = 'score', title }: SkillRadarChartProps) {
  // Prepare data for radar chart
  const data = skills.slice(0, 6).map(skill => ({
    skill: skill.name.length > 15 ? skill.name.substring(0, 15) + '...' : skill.name,
    fullName: skill.name,
    score: type === 'score' ? skill.ai_score || levelToScore(skill.level) : (Number(skill.avg_rating) || 0) * 20,
    level: skill.level,
    rating: Number(skill.avg_rating) || 0
  }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-xl">
        <div className="text-center">
          <p className="text-gray-500 mb-2">Hali ko'nikmalar yo'q</p>
          <p className="text-sm text-gray-400">Ko'nikmalar qo'shing va ularni bu yerda ko'ring</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      )}
      <ResponsiveContainer width="100%" height={400}>
        <RadarChart data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis 
            dataKey="skill" 
            tick={{ fill: '#6b7280', fontSize: 12 }}
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 100]} 
            tick={{ fill: '#6b7280', fontSize: 12 }}
          />
          <Radar
            name={type === 'score' ? 'Ko\'nikma Darajasi' : 'Reyting'}
            dataKey="score"
            stroke="#2563eb"
            fill="#3b82f6"
            fillOpacity={0.6}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const data = payload[0].payload;
                return (
                  <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                    <p className="font-semibold text-gray-900">{data.fullName}</p>
                    <p className="text-sm text-gray-600">
                      Daraja: <span className="font-medium capitalize">{data.level}</span>
                    </p>
                    {type === 'score' ? (
                      <p className="text-sm text-primary-600">
                        Ball: <span className="font-bold">{Math.round(data.score)}/100</span>
                      </p>
                    ) : (
                      <p className="text-sm text-yellow-600">
                        Reyting: <span className="font-bold">{typeof data.rating === 'number' ? data.rating.toFixed(1) : (Number(data.rating) || 0).toFixed(1)}★</span>
                      </p>
                    )}
                  </div>
                );
              }
              return null;
            }}
          />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="circle"
          />
        </RadarChart>
      </ResponsiveContainer>
      
      {/* Legend for skill levels */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-blue-300"></div>
          <span className="text-xs text-gray-600">Beginner (0-25)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-blue-400"></div>
          <span className="text-xs text-gray-600">Intermediate (25-50)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <span className="text-xs text-gray-600">Advanced (50-75)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-blue-600"></div>
          <span className="text-xs text-gray-600">Expert (75-100)</span>
        </div>
      </div>
    </div>
  );
}

