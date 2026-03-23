import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Dumbbell, Plus, Trash2 } from 'lucide-react';

const Workouts: React.FC = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    type: 'Бег',
    duration_min: '',
    notes: '',
  });

  const workoutTypes = ['Бег', 'Силовая', 'Йога', 'Плавание', 'Велосипед', 'Ходьба', 'Теннис', 'Футбол', 'Другое'];

  useEffect(() => {
    if (user) fetchEntries();
  }, [user]);

  const fetchEntries = async () => {
    const { data, error } = await supabase
      .from('workout_entries')
      .select('*')
      .order('logged_at', { ascending: false });
    if (data) setEntries(data);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('workout_entries').insert({
      user_id: user?.id,
      type: formData.type,
      duration_min: parseInt(formData.duration_min),
      notes: formData.notes,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    if (!error) {
      setFormData({ type: 'Бег', duration_min: '', notes: '' });
      fetchEntries();
    }
  };

  const deleteEntry = async (id: string) => {
    const { error } = await supabase.from('workout_entries').delete().eq('id', id);
    if (!error) fetchEntries();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-purple-100 rounded-full text-purple-600">
          <Dumbbell size={32} />
        </div>
        <h2 className="text-2xl font-bold">Дневник тренировок</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="md:col-span-1 bg-white p-6 rounded-2xl border space-y-4 h-fit">
          <h3 className="font-bold text-gray-900">Добавить тренировку</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Вид спорта</label>
            <select
              className="w-full border rounded-lg p-2.5 text-sm"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              {workoutTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Длительность (мин)</label>
            <input
              type="number"
              placeholder="Мин"
              required
              className="w-full border rounded-lg p-2.5 text-sm"
              value={formData.duration_min}
              onChange={(e) => setFormData({ ...formData, duration_min: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Комментарий</label>
            <textarea
              placeholder="Добавьте заметку..."
              className="w-full border rounded-lg p-2.5 text-sm h-24"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            ></textarea>
          </div>
          <button className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white rounded-lg p-2.5 font-semibold hover:bg-blue-700">
            <Plus size={18} />
            Записать
          </button>
        </form>

        <div className="md:col-span-2 space-y-4">
          <h3 className="font-bold text-gray-900">История тренировок</h3>
          {entries.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-2xl text-gray-400">
              Вы еще не записали ни одной тренировки
            </div>
          ) : (
            <div className="space-y-3">
              {entries.map((entry) => (
                <div key={entry.id} className="p-4 bg-white border rounded-xl flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                      <Dumbbell size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{entry.type}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(entry.logged_at).toLocaleDateString()} • {entry.duration_min} мин
                      </p>
                      {entry.notes && <p className="text-sm text-gray-600 mt-1 italic">"{entry.notes}"</p>}
                    </div>
                  </div>
                  <button 
                    onClick={() => deleteEntry(entry.id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Workouts;
