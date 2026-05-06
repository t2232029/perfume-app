"use client";

import { useState, useEffect } from 'react';
import { CloudRain, Sun, Cloud, Thermometer, Sparkles, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function Home() {
  const [weather, setWeather] = useState(null);
  const [myPerfumes, setMyPerfumes] = useState([]);
  const [suggestion, setSuggestion] = useState(null);

  useEffect(() => {
    fetchWeather();
    fetchMyPerfumes();
  }, []);

  useEffect(() => {
    if (weather && myPerfumes.length > 0) {
      const temp = weather.temperature;
      let currentSeason = 'spring';
      if (temp >= 25) currentSeason = 'summer';
      else if (temp <= 15) currentSeason = 'winter';
      else if (temp > 15 && temp < 25) currentSeason = 'autumn';

      const suitablePerfumes = myPerfumes.filter(mp => 
        mp.perfumes?.season.includes(currentSeason)
      );

      if (suitablePerfumes.length > 0) {
        const randomChoice = suitablePerfumes[Math.floor(Math.random() * suitablePerfumes.length)];
        setSuggestion(randomChoice.perfumes);
      } else {
        setSuggestion(myPerfumes[0].perfumes);
      }
    }
  }, [weather, myPerfumes]);

  const fetchWeather = async () => {
    try {
      const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=35.6895&longitude=139.6917&current_weather=true');
      const data = await res.json();
      setWeather(data.current_weather);
    } catch (error) {
      console.error('Weather fetch error:', error);
    }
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

  const getWeatherIcon = (code) => {
    if (code <= 3) return <Sun size={32} color="#fcd34d" />;
    if (code >= 50 && code <= 69) return <CloudRain size={32} color="#94a3b8" />;
    return <Cloud size={32} color="#e2e8f0" />;
  };

  const getWeatherText = (code) => {
    if (code <= 3) return '晴れ / 曇り';
    if (code >= 50 && code <= 69) return '雨';
    return 'その他';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh' }}>
      <header style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 className="title">ScentWeather</h1>
        <p className="subtitle">今日の空気感に、最適な香りをまとおう</p>
      </header>

      {/* 今日の提案メインカード */}
      <section className="glass-panel" style={{ width: '100%', maxWidth: '650px', padding: '3rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
          {/* 天気情報エリア */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '2rem' }}>
            <div>
              <div style={{ fontSize: '1rem', color: '#94a3b8', marginBottom: '0.5rem' }}>Tokyo, Japan</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                {weather ? getWeatherIcon(weather.weathercode) : <Sun size={32} color="#fcd34d" />}
                <span style={{ fontSize: '3.5rem', fontWeight: '800' }}>{weather ? `${Math.round(weather.temperature)}°C` : '--°C'}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: '600', color: '#e2e8f0' }}>{weather ? getWeatherText(weather.weathercode) : '取得中...'}</div>
              <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '0.3rem' }}>現在のコンディション</div>
            </div>
          </div>
          
          {/* 香水提案エリア */}
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            {suggestion ? (
              <div style={{ animation: 'fadeIn 0.8s ease-out' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#38bdf8', fontSize: '0.9rem', fontWeight: '700', letterSpacing: '0.1em', marginBottom: '1.5rem', textTransform: 'uppercase' }}>
                  <Sparkles size={16} /> Selected for you
                </div>
                <h2 style={{ fontSize: '0.9rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '0.5rem' }}>{suggestion.brand}</h2>
                <h3 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1.5rem', color: '#fff' }}>{suggestion.name}</h3>
                <p style={{ color: '#94a3b8', fontSize: '1.1rem', lineHeight: '1.8', maxWidth: '500px', margin: '0 auto' }}>
                  {suggestion.description}
                </p>
              </div>
            ) : (
              <div style={{ padding: '2rem 0' }}>
                <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>マイ香水を登録すると、ここに提案が表示されます。</p>
                <Link href="/collection" className="btn">
                  香水を登録しにいく <ArrowRight size={18} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {suggestion && (
        <div style={{ marginTop: '2rem' }}>
          <Link href="/collection" style={{ color: '#64748b', textDecoration: 'none', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            コレクションを管理する <ArrowRight size={14} />
          </Link>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
