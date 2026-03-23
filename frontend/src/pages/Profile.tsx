import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Save, User as UserIcon } from 'lucide-react';

const Profile: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    name: '',
    gender: 'other',
    height_cm: '',
    weight_kg: '',
    age: '',
  });

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user?.id)
      .single();

    if (data) {
      setProfile({
        name: data.name || '',
        gender: data.gender || 'other',
        height_cm: data.height_cm?.toString() || '',
        weight_kg: data.weight_kg?.toString() || '',
        age: data.age?.toString() || '',
      });
    }
    setLoading(false);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { error } = await supabase.from('profiles').upsert({
      id: user?.id,
      name: profile.name,
      gender: profile.gender,
      height_cm: profile.height_cm ? parseFloat(profile.height_cm) : null,
      weight_kg: profile.weight_kg ? parseFloat(profile.weight_kg) : null,
      age: profile.age ? parseInt(profile.age) : null,
      updated_at: new Date().toISOString(),
    });
    if (!error) alert('Профиль обновлен!');
    else alert('Ошибка при обновлении: ' + error.message);
    setSaving(false);
  };

  if (loading) return <div>Загрузка...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-blue-100 rounded-full text-blue-600">
          <UserIcon size={32} />
        </div>
        <h2 className="text-2xl font-bold">Личный профиль</h2>
      </div>

      <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">Имя</label>
          <input
            type="text"
            className="w-full border rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Пол</label>
          <select
            className="w-full border rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500"
            value={profile.gender}
            onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
          >
            <option value="male">Мужской</option>
            <option value="female">Женский</option>
            <option value="other">Другой</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Возраст</label>
          <input
            type="number"
            min="0"
            max="120"
            className="w-full border rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500"
            value={profile.age}
            onChange={(e) => setProfile({ ...profile, age: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Рост (см)</label>
          <input
            type="number"
            min="0"
            className="w-full border rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500"
            value={profile.height_cm}
            onChange={(e) => setProfile({ ...profile, height_cm: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Вес (кг)</label>
          <input
            type="number"
            step="0.1"
            min="0"
            className="w-full border rounded-lg p-2.5 focus:ring-blue-500 focus:border-blue-500"
            value={profile.weight_kg}
            onChange={(e) => setProfile({ ...profile, weight_kg: e.target.value })}
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white rounded-lg p-3 font-semibold hover:bg-blue-700 transition-colors"
          >
            <Save size={20} />
            {saving ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;
