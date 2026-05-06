"use client";

import { useState, useEffect } from 'react';
import { CloudRain, Sun, Cloud, Search, Plus, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function Home() {
  const [weather, setWeather] = useState(null);
  const [perfumes, setPerfumes] = useState([]);
  const [myPerfumes, setMyPerfumes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestion, setSuggestion] = useState(null);

  // 初回データ読み込み
  useEffect(() => {
    fetchWeather();
    fetchPerfumes();
    fetchMyPerfumes();
  }, []);

  // 天気によっておすすめを決める
  useEffect(() => {
    if (weather && myPerfumes.length > 0) {
      const temp = weather.temperature;
      let currentSeason = 'spring';
      if (temp >= 25) currentSeason = 'summer';
      else if (temp <= 15) currentSeason = 'winter';
      else if (temp > 15 && temp < 25) currentSeason = 'autumn';

      // 自分が持っている香水から季節に合うものを探す
      const suitablePerfumes = myPerfumes.filter(mp => 
        mp.perfumes.season.includes(currentSeason)
      );

      if (suitablePerfumes.length > 0) {
        // ランダムで1つ選ぶ
        const randomChoice = suitablePerfumes[Math.floor(Math.random() * suitablePerfumes.length)];
        setSuggestion(randomChoice.perfumes);
      } else {
        // 合うものがなければ持っているものから適当に選ぶ
        setSuggestion(myPerfumes[0].perfumes);
      }
    }
  }, [weather, myPerfumes]);

  const fetchWeather = async () => {
    try {
      // 東京の天気を取得 (Open-Meteo API, キー不要)
      const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=35.6895&longitude=139.6917&current_weather=true');
      const data = await res.json();
      setWeather(data.current_weather);
    } catch (error) {
      console.error('Weather fetch error:', error);
    }
  };

  const fetchPerfumes = async () => {
    const { data, error } = await supabase.from('perfumes').select('*');
    if (!error) setPerfumes(data);
  };

  const fetchMyPerfumes = async () => {
    const { data, error } = await supabase
      .from('my_perfumes')
      .select(`
        id,
        perfumes (
          id,
          name,
          brand,
          description,
          season
        )
      `);
    if (!error && data) {
      setMyPerfumes(data);
    }
  };

  const addToMyPerfumes = async (perfumeId) => {
    const { error } = await supabase
      .from('my_perfumes')
      .insert([{ perfume_id: perfumeId }]);
    
    if (!error) {
      fetchMyPerfumes(); // リストを更新
    }
  };

  // 検索結果のフィルタリング
  const filteredPerfumes = perfumes.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 天気コードからアイコンを判定
  const getWeatherIcon = (code) => {
    if (code <= 3) return <Sun size={28} color="#fcd34d" />;
    if (code >= 50 && code <= 69) return <CloudRain size={28} color="#94a3b8" />;
    return <Cloud size={28} color="#e2e8f0" />;
  };

  const getWeatherText = (code) => {
    if (code <= 3) return '晴れ / 曇り';
    if (code >= 50 && code <= 69) return '雨';
    return 'その他';
  };

  return (
    <div>
      <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 className="title">ScentWeather</h1>
        <p className="subtitle">今日の天気と気温から、まとう香りを選ぶ</p>
      </header>

      {/* 今日の提案セクション */}
      <section className="glass-panel" style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {weather ? getWeatherIcon(weather.weathercode) : <Sun size={28} color="#fcd34d" />} 
          今日の提案
        </h2>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
          {/* 天気情報 */}
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ fontSize: '3.5rem', fontWeight: '800', lineHeight: '1' }}>
              {weather ? `${Math.round(weather.temperature)}°C` : '--°C'}
            </div>
            <div style={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', fontSize: '1.1rem' }}>
              {weather ? getWeatherText(weather.weathercode) : '取得中...'}
            </div>
          </div>
          
          {/* 香水の提案 */}
          <div style={{ flex: 2, minWidth: '300px', background: 'rgba(15, 23, 42, 0.4)', padding: '2rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ fontSize: '0.9rem', color: '#38bdf8', marginBottom: '0.5rem', fontWeight: '600', letterSpacing: '0.05em' }}>
              ✨ 本日のおすすめ
            </div>
            {suggestion ? (
              <>
                <h3 style={{ fontSize: '2rem', marginBottom: '0.2rem', fontWeight: '800' }}>{suggestion.brand}</h3>
                <p style={{ fontSize: '1.2rem', color: '#e2e8f0', marginBottom: '1.2rem', fontWeight: '300' }}>{suggestion.name}</p>
                <p style={{ color: '#94a3b8', fontSize: '1rem', lineHeight: '1.6' }}>
                  {suggestion.description}
                </p>
              </>
            ) : (
              <div style={{ color: '#94a3b8', padding: '1rem 0' }}>
                マイ香水が登録されていません。下から検索して追加してね！
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 香水検索セクション */}
      <section className="glass-panel">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Search size={24} color="#a855f7" /> 香水を探す・追加する
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <input 
            type="text" 
            placeholder="香水の名前やブランドを入力..." 
            className="input-field"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
          {searchQuery && filteredPerfumes.map(perfume => {
            const isOwned = myPerfumes.some(mp => mp.perfumes?.id === perfume.id);
            return (
              <div key={perfume.id} style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.2rem' }}>{perfume.brand}</div>
                  <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>{perfume.name}</div>
                </div>
                <button 
                  onClick={() => !isOwned && addToMyPerfumes(perfume.id)}
                  style={{ 
                    marginTop: '1rem',
                    padding: '0.5rem',
                    borderRadius: '8px',
                    border: 'none',
                    background: isOwned ? 'rgba(34, 197, 94, 0.2)' : 'rgba(56, 189, 248, 0.2)',
                    color: isOwned ? '#4ade80' : '#38bdf8',
                    cursor: isOwned ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.2s'
                  }}
                >
                  {isOwned ? <><Check size={16}/> 登録済み</> : <><Plus size={16}/> マイリストに追加</>}
                </button>
              </div>
            )
          })}
          {searchQuery && filteredPerfumes.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: '#64748b' }}>
              見つかりませんでした
            </div>
          )}
        </div>
        
        {!searchQuery && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }}>
            名前やブランド（「Jo Malone」など）で検索して、マイリストに追加しましょう！
          </div>
        )}
      </section>
    </div>
  );
}
