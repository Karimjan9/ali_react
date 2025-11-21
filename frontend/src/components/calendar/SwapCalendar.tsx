'use client';

import { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, isToday, addMonths, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';

interface SwapEvent {
  id: number;
  title: string;
  date: Date;
  time: string;
  status: string;
  skill_offered?: string;
  skill_requested?: string;
  partner?: string;
}

interface SwapCalendarProps {
  events?: SwapEvent[];
  onDateSelect?: (date: Date) => void;
  onEventClick?: (event: SwapEvent) => void;
}

export default function SwapCalendar({ events = [], onDateSelect, onEventClick }: SwapCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const handlePrevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleDateClick = (day: Date) => {
    setSelectedDate(day);
    onDateSelect?.(day);
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => isSameDay(new Date(event.date), date));
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'scheduled': 'bg-blue-100 text-blue-800',
      'completed': 'bg-green-100 text-green-800',
      'cancelled': 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  // Generate calendar days
  const days = [];
  let day = startDate;
  while (day <= endDate) {
    days.push(day);
    day = addDays(day, 1);
  }

  const weekDays = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      {/* Calendar Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white p-4">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={handlePrevMonth}
            className="p-2 hover:bg-white/20 rounded-lg transition"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center space-x-2">
            <CalendarIcon className="h-5 w-5" />
            <h2 className="text-xl font-semibold">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
          </div>
          <button
            onClick={handleNextMonth}
            className="p-2 hover:bg-white/20 rounded-lg transition"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="p-4">
        {/* Week Days */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDays.map((day) => (
            <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
          {days.map((day, idx) => {
            const dayEvents = getEventsForDate(day);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isTodayDate = isToday(day);

            return (
              <button
                key={idx}
                onClick={() => handleDateClick(day)}
                className={`
                  relative aspect-square p-2 rounded-lg text-sm transition-all
                  ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-900'}
                  ${isTodayDate ? 'bg-primary-50 border-2 border-primary-600 font-bold' : ''}
                  ${isSelected ? 'bg-primary-100 ring-2 ring-primary-600' : 'hover:bg-gray-100'}
                  ${dayEvents.length > 0 ? 'font-semibold' : ''}
                `}
              >
                <div>{format(day, 'd')}</div>
                {dayEvents.length > 0 && (
                  <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex space-x-1">
                    {dayEvents.slice(0, 3).map((_, i) => (
                      <div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-primary-600"
                      />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Events */}
      {selectedDate && (
        <div className="border-t border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
            <Clock className="h-4 w-4 mr-2" />
            {format(selectedDate, 'd MMMM yyyy')}
          </h3>
          
          {getEventsForDate(selectedDate).length > 0 ? (
            <div className="space-y-2">
              {getEventsForDate(selectedDate).map((event) => (
                <button
                  key={event.id}
                  onClick={() => onEventClick?.(event)}
                  className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{event.title}</p>
                      {event.skill_offered && event.skill_requested && (
                        <p className="text-sm text-gray-600">
                          {event.skill_offered} ↔ {event.skill_requested}
                        </p>
                      )}
                      {event.partner && (
                        <p className="text-sm text-gray-500">
                          Sherik: {event.partner}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        ⏰ {event.time}
                      </p>
                    </div>
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
                      {event.status}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">
              Bu kunda hech qanday swap yo'q
            </p>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="border-t border-gray-200 p-4 bg-gray-50">
        <p className="text-xs text-gray-600 mb-2 font-semibold">Status:</p>
        <div className="flex flex-wrap gap-2">
          <span className="px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-800">
            Kutilmoqda
          </span>
          <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
            Rejalashtirilgan
          </span>
          <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
            Tugallangan
          </span>
          <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
            Bekor qilingan
          </span>
        </div>
      </div>
    </div>
  );
}

