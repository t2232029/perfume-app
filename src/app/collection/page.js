"use client";

import { useState, useEffect } from 'react';
import { Search, Plus, Check, Library, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function Collection() {
  const [perfumes, setPerfumes] = useState([]);
  const [myPerfumes, setMyPerfumes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchPerfumes();
    fetchMyPerfumes();
  }, []);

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
      fetchMyPerfumes();
    }
  };

  const removeFromMyPerfumes = async (id) => {
    const { error } = await supabase
      .from('my_perfumes')
      .delete()
      .eq('id', id);
    
    if (!error) {
      fetchMyPerfumes();
    }
  };

  const filteredPerfumes = perfumes.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.brand.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 className="title">My Collection</h1>
        <p className="subtitle">持っている香水の管理と新しい香水の追加</p>
      </header>

      {/* マイ香水リスト */}
      <section className="glass-panel" style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Library size={28} color="#38bdf8" /> あなたのコレクション
        </h2>
        
        {myPerfumes.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {myPerfumes.map(mp => (
              <div key={mp.id} style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
                <div style={{ fontSize: '0.8rem', color: '#38bdf8', marginBottom: '0.2rem', fontWeight: '600' }}>{mp.perfumes?.brand}</div>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '0.5rem' }}>{mp.perfumes?.name}</div>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1rem' }}>{mp.perfumes?.description}</p>
                <button 
                  onClick={() => removeFromMyPerfumes(mp.id)}
                  style={{ 
                    position: 'absolute', top: '1rem', right: '1rem', 
                    background: 'none', border: 'none', color: '#ef4444', 
                    cursor: 'pointer', opacity: '0.6' 
                  }}
                  title="リストから削除"
                >
                  <Trash2 size={18} />
                </button>
                <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                  {mp.perfumes?.season.map(s => (
                    <span key={s} style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', color: '#64748b' }}>
                      #{s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8', background: 'rgba(0,0,0,0.2)', borderRadius: '12px' }}>
            まだコレクションがありません。下の検索から追加してみましょう！
          </div>
        )}
      </section>

      {/* 香水検索セクション */}
      <section className="glass-panel">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Search size={24} color="#a855f7" /> 新しい香水を探す
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <input 
            type="text" 
            placeholder="ブランド名や香水名で検索..." 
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
                  <div style={{ fontWeight: '600' }}>{perfume.name}</div>
                </div>
                <button 
                  onClick={() => !isOwned && addToMyPerfumes(perfume.id)}
                  style={{ 
                    marginTop: '1rem', padding: '0.6rem', borderRadius: '8px', border: 'none',
                    background: isOwned ? 'rgba(34, 197, 94, 0.1)' : 'rgba(56, 189, 248, 0.1)',
                    color: isOwned ? '#4ade80' : '#38bdf8',
                    cursor: isOwned ? 'default' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                    fontWeight: '600', transition: 'all 0.2s'
                  }}
                >
                  {isOwned ? <><Check size={16}/> 登録済み</> : <><Plus size={16}/> コレクションに追加</>}
                </button>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  );
}
