'use client';

import { Award, Star, Users } from 'lucide-react';
import { getSkillLevelColor } from '@/lib/utils';

interface SkillCardProps {
  skill: {
    id: number;
    name: string;
    description?: string;
    level: string;
    ai_score: number;
    avg_rating: number;
    times_taught: number;
    user_details?: {
      full_name: string;
      avatar?: string;
      rating: number;
    };
  };
  onClick?: () => void;
}

export default function SkillCard({ skill, onClick }: SkillCardProps) {
  return (
    <div
      className="card-hover"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {/* Skill Info */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 mb-1">
            {skill.name}
          </h3>
          <span className={`badge ${getSkillLevelColor(skill.level)}`}>
            {skill.level}
          </span>
        </div>
        {skill.ai_score > 0 && (
          <div className="flex items-center space-x-1 text-accent-600">
            <Award className="h-5 w-5" />
            <span className="font-semibold">{skill.ai_score}</span>
          </div>
        )}
      </div>

      {/* Description */}
      {skill.description && (
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {skill.description}
        </p>
      )}

      {/* Stats */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-1">
          <Star className="h-4 w-4 text-yellow-500 fill-current" />
          <span>{skill.avg_rating > 0 ? Number(skill.avg_rating).toFixed(1) : 'New'}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Users className="h-4 w-4" />
          <span>{skill.times_taught} sessions</span>
        </div>
      </div>

      {/* User Info (if available) */}
      {skill.user_details && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            {skill.user_details.avatar ? (
              <img
                src={skill.user_details.avatar}
                alt={skill.user_details.full_name}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-primary-600 font-semibold text-sm">
                  {skill.user_details.full_name.charAt(0)}
                </span>
              </div>
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">
                {skill.user_details.full_name}
              </p>
              <div className="flex items-center space-x-1">
                <Star className="h-3 w-3 text-yellow-500 fill-current" />
                <span className="text-xs text-gray-500">
                  {Number(skill.user_details.rating).toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


