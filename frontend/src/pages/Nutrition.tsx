import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Utensils } from 'lucide-react';

const Nutrition: React.FC = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [goal, setGoal] = useState<number>(2000);
  const [formData, setFormData] = useState({
    name: '',
    meal_type: 'Завтрак',
    calories: '',
    weight_gram: '',
  });

  useEffect(() => {
    if (user) {
      fetchEntries();
      fetchGoal();
    }
  }, [user]);

  const fetchEntries = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('nutrition_entries')
      .select('*')
      .gte('logged_at', today)
      .order('logged_at', { ascending: false });
    if (data) setEntries(data);
    setLoading(false);
  };

  const fetchGoal = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('daily_calorie_goal')
      .eq('id', user?.id)
      .single();
    if (data) setGoal(data.daily_calorie_goal || 2000);
  };

  const updateGoal = async (newGoal: number) => {
    setGoal(newGoal);
    await supabase
      .from('profiles')
      .update({ daily_calorie_goal: newGoal })
      .eq('id', user?.id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('nutrition_entries').insert({
      user_id: user?.id,
      name: formData.name,
      meal_type: formData.meal_type,
      calories: parseInt(formData.calories),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    if (!error) {
      setFormData({ name: '', meal_type: 'Завтрак', calories: '', weight_gram: '' });
      fetchEntries();
    }
  };

  const deleteEntry = async (id: string) => {
    const { error } = await supabase.from('nutrition_entries').delete().eq('id', id);
    if (!error) fetchEntries();
  };

  const totalCalories = entries.reduce((acc, entry) => acc + (entry.calories || 0), 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-green-100 rounded-full text-green-600">
            <Utensils size={32} />
          </div>
          <h2 className="text-2xl font-bold">Дневник питания</h2>
        </div>
        <div className="bg-white p-4 rounded-xl border flex items-center gap-4">
          <span className="text-sm font-medium text-gray-500">Цель по ккал:</span>
          <input 
            type="number"
            className="w-24 border rounded p-1 text-center font-bold text-blue-600"
            value={goal}
            onChange={(e) => updateGoal(parseInt(e.target.value))}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
            <h3 className="text-lg font-bold text-blue-900 mb-2">Всего сегодня</h3>
            <p className="text-4xl font-black text-blue-600">
              {totalCalories} <span className="text-base font-normal">ккал</span>
            </p>
            <div className="mt-4 w-full bg-blue-200 rounded-full h-2.5">
              <div 
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (totalCalories / goal) * 100)}%` }}
              ></div>
            </div>
            <p className="mt-2 text-xs text-blue-700">Осталось: {Math.max(0, goal - totalCalories)} ккал</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border space-y-4">
            <h3 className="font-bold text-gray-900">Добавить запись</h3>
            <input
              type="text"
              placeholder="Название продукта"
              required
              className="w-full border rounded-lg p-2.5 text-sm"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <select
              className="w-full border rounded-lg p-2.5 text-sm"
              value={formData.meal_type}
              onChange={(e) => setFormData({ ...formData, meal_type: e.target.value })}
            >
              <option value="Завтрак">Завтрак</option>
              <option value="Обед">Обед</option>
              <option value="Ужин">Ужин</option>
              <option value="Перекус">Перекус</option>
            </select>
            <input
              type="number"
              placeholder="Ккал"
              required
              className="w-full border rounded-lg p-2.5 text-sm"
              value={formData.calories}
              onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
            />
            <button className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white rounded-lg p-2.5 font-semibold hover:bg-blue-700">
              <Plus size={18} />
              Добавить
            </button>
          </form>
        </div>

        <div className="md:col-span-2 space-y-4">
          <h3 className="font-bold text-gray-900">Записи за сегодня</h3>
          {entries.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-2xl text-gray-400">
              Сегодня еще нет записей
            </div>
          ) : (
            <div className="space-y-2">
              {entries.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-4 bg-white border rounded-xl hover:shadow-sm transition-shadow">
                  <div>
                    <p className="font-bold text-gray-900">{entry.name}</p>
                    <p className="text-xs text-gray-500">{entry.meal_type} • {new Date(entry.logged_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-blue-600">{entry.calories} ккал</span>
                    <button 
                      onClick={() => deleteEntry(entry.id)}
                      className="p-2 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Nutrition;
