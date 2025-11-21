'use client';

import { useState } from 'react';
import { Clock, Plus, X } from 'lucide-react';

interface TimeSlot {
  id?: number;
  day_of_week: number;
  day_name: string;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

interface TimeSlotPickerProps {
  availability?: TimeSlot[];
  onSave?: (slots: TimeSlot[]) => void;
}

const WEEKDAYS = [
  { value: 0, label: 'Dushanba' },
  { value: 1, label: 'Seshanba' },
  { value: 2, label: 'Chorshanba' },
  { value: 3, label: 'Payshanba' },
  { value: 4, label: 'Juma' },
  { value: 5, label: 'Shanba' },
  { value: 6, label: 'Yakshanba' },
];

export default function TimeSlotPicker({ availability = [], onSave }: TimeSlotPickerProps) {
  const [slots, setSlots] = useState<TimeSlot[]>(availability);
  const [isAdding, setIsAdding] = useState(false);
  const [newSlot, setNewSlot] = useState({
    day_of_week: 0,
    start_time: '09:00',
    end_time: '10:00',
  });

  const handleAddSlot = () => {
    const day = WEEKDAYS.find(d => d.value === newSlot.day_of_week);
    const slot: TimeSlot = {
      ...newSlot,
      day_name: day?.label || '',
      is_active: true,
    };
    setSlots([...slots, slot]);
    setIsAdding(false);
    onSave?.([...slots, slot]);
  };

  const handleRemoveSlot = (index: number) => {
    const updatedSlots = slots.filter((_, i) => i !== index);
    setSlots(updatedSlots);
    onSave?.(updatedSlots);
  };

  const handleToggleSlot = (index: number) => {
    const updatedSlots = slots.map((slot, i) => 
      i === index ? { ...slot, is_active: !slot.is_active } : slot
    );
    setSlots(updatedSlots);
    onSave?.(updatedSlots);
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 flex items-center">
          <Clock className="h-6 w-6 mr-2 text-primary-600" />
          Bo'sh Vaqtlarim
        </h3>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="btn-primary flex items-center space-x-2 text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Qo'shish</span>
        </button>
      </div>

      {/* Add New Slot Form */}
      {isAdding && (
        <div className="mb-6 p-4 bg-primary-50 rounded-lg border border-primary-200">
          <h4 className="font-semibold text-gray-900 mb-3">Yangi Vaqt Qo'shish</h4>
          <div className="grid md:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kun
              </label>
              <select
                value={newSlot.day_of_week}
                onChange={(e) => setNewSlot({ ...newSlot, day_of_week: Number(e.target.value) })}
                className="input-field text-sm"
              >
                {WEEKDAYS.map(day => (
                  <option key={day.value} value={day.value}>
                    {day.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Boshlanish
              </label>
              <input
                type="time"
                value={newSlot.start_time}
                onChange={(e) => setNewSlot({ ...newSlot, start_time: e.target.value })}
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tugash
              </label>
              <input
                type="time"
                value={newSlot.end_time}
                onChange={(e) => setNewSlot({ ...newSlot, end_time: e.target.value })}
                className="input-field text-sm"
              />
            </div>
          </div>
          <div className="flex space-x-2 mt-3">
            <button onClick={handleAddSlot} className="btn-primary text-sm">
              Saqlash
            </button>
            <button 
              onClick={() => setIsAdding(false)} 
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-300 transition"
            >
              Bekor Qilish
            </button>
          </div>
        </div>
      )}

      {/* Availability Slots */}
      <div className="space-y-3">
        {slots.length > 0 ? (
          slots.map((slot, index) => (
            <div
              key={index}
              className={`flex items-center justify-between p-4 rounded-lg border transition ${
                slot.is_active 
                  ? 'bg-white border-gray-200 hover:border-primary-300' 
                  : 'bg-gray-50 border-gray-200 opacity-60'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center space-x-3">
                  <span className="font-semibold text-gray-900">{slot.day_name}</span>
                  <span className="text-sm text-gray-600">
                    {slot.start_time} - {slot.end_time}
                  </span>
                  {!slot.is_active && (
                    <span className="text-xs px-2 py-1 bg-gray-200 text-gray-600 rounded-full">
                      O'chirilgan
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleToggleSlot(index)}
                  className={`px-3 py-1 text-xs rounded-lg transition ${
                    slot.is_active 
                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                      : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                  }`}
                >
                  {slot.is_active ? 'O\'chirish' : 'Yoqish'}
                </button>
                <button
                  onClick={() => handleRemoveSlot(index)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 mb-2">Bo'sh vaqtlaringiz yo'q</p>
            <p className="text-sm text-gray-400">
              Qo'shish tugmasini bosib, qachon bo'sh ekanligingizni kiriting
            </p>
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-900">
          💡 <strong>Maslahat:</strong> Bo'sh vaqtlaringizni qo'shsangiz, 
          AI avtomatik ravishda siz bilan bir vaqtda bo'sh bo'lgan sheriklar topadi.
        </p>
      </div>
    </div>
  );
}

