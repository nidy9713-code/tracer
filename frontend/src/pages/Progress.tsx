import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, Scale, Target, Calendar } from 'lucide-react';

const Progress: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    caloriesToday: 0,
    calorieGoal: 2000,
    workoutsThisWeek: 0,
    currentWeight: 0,
    weightHistory: [] as any[],
  });

  useEffect(() => {
    if (user) fetchAllStats();
  }, [user]);

  const fetchAllStats = async () => {
    const today = new Date().toISOString().split('T')[0];
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    // 1. Calories Today
    const { data: nutritionToday } = await supabase
      .from('nutrition_entries')
      .select('calories')
      .gte('logged_at', today);
    const caloriesToday = nutritionToday?.reduce((acc, e) => acc + (e.calories || 0), 0) || 0;

    // 2. Calorie Goal and Current Weight from Profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('daily_calorie_goal, weight_kg')
      .eq('id', user?.id)
      .single();

    // 3. Workouts This Week
    const { data: workouts } = await supabase
      .from('workout_entries')
      .select('id')
      .gte('logged_at', startOfWeek.toISOString());
    const workoutsThisWeek = workouts?.length || 0;

    // 4. Weight History
    const { data: weightLogs } = await supabase
      .from('progress_entries')
      .select('*')
      .order('logged_at', { ascending: false })
      .limit(10);

    setStats({
      caloriesToday,
      calorieGoal: profile?.daily_calorie_goal || 2000,
      workoutsThisWeek,
      currentWeight: profile?.weight_kg || 0,
      weightHistory: weightLogs || [],
    });
    setLoading(false);
  };

  const addWeightLog = async (weight: number) => {
    const { error } = await supabase.from('progress_entries').insert({
      user_id: user?.id,
      weight_kg: weight,
      logged_at: new Date().toISOString(),
    });
    if (!error) {
      await supabase.from('profiles').update({ weight_kg: weight }).eq('id', user?.id);
      fetchAllStats();
    }
  };

  if (loading) return <div>Загрузка...</div>;

  const caloriePercent = Math.min(100, (stats.caloriesToday / stats.calorieGoal) * 100);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-orange-100 rounded-full text-orange-600">
          <TrendingUp size={32} />
        </div>
        <h2 className="text-2xl font-bold">Прогресс и цели</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-2 text-blue-600 mb-4 font-bold text-sm uppercase">
            <Target size={16} /> Калории сегодня
          </div>
          <p className="text-3xl font-black text-gray-900">{stats.caloriesToday}</p>
          <p className="text-sm text-gray-500 mb-4">из {stats.calorieGoal} ккал</p>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${caloriePercent > 100 ? 'bg-red-500' : 'bg-blue-600'}`} 
              style={{ width: `${caloriePercent}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-2 text-purple-600 mb-4 font-bold text-sm uppercase">
            <Calendar size={16} /> Тренировок (7д)
          </div>
          <p className="text-3xl font-black text-gray-900">{stats.workoutsThisWeek}</p>
          <p className="text-sm text-gray-500">Занятий за неделю</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-2 text-green-600 mb-4 font-bold text-sm uppercase">
            <Scale size={16} /> Текущий вес
          </div>
          <p className="text-3xl font-black text-gray-900">{stats.currentWeight} <span className="text-lg">кг</span></p>
          <button 
            onClick={() => {
              const weight = prompt('Введите новый вес (кг)', stats.currentWeight.toString());
              if (weight) addWeightLog(parseFloat(weight));
            }}
            className="mt-4 text-sm font-bold text-blue-600 hover:underline"
          >
            Обновить вес
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl border shadow-sm">
          <div className="flex items-center gap-2 text-orange-600 mb-4 font-bold text-sm uppercase">
            <TrendingUp size={16} /> Статус плана
          </div>
          <p className="text-3xl font-black text-gray-900">{Math.round(caloriePercent)}%</p>
          <p className="text-sm text-gray-500">Выполнение нормы</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl border shadow-sm">
        <h3 className="text-xl font-bold mb-6">История веса</h3>
        {stats.weightHistory.length === 0 ? (
          <p className="text-center py-8 text-gray-400">Данные отсутствуют</p>
        ) : (
          <div className="space-y-4">
            {stats.weightHistory.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-3 border-b last:border-0">
                <span className="font-medium text-gray-600">
                  {new Date(log.logged_at).toLocaleDateString()}
                </span>
                <span className="font-bold text-lg text-gray-900">{log.weight_kg} кг</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Progress;
