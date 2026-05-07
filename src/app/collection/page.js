"use client";

import { useState, useEffect } from 'react';
import { Search, Plus, Check, Library, Trash2, Info } from 'lucide-react';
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
    const { data, error } = await supabase.from('perfumes').select('*').order('brand', { ascending: true });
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
          name_jp,
          brand,
          brand_jp,
          description,
          season,
          notes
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

  const filteredPerfumes = perfumes.filter(p => {
    const query = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(query) || 
           (p.name_jp && p.name_jp.includes(query)) ||
           p.brand.toLowerCase().includes(query) ||
           (p.brand_jp && p.brand_jp.includes(query)) ||
           (p.notes && p.notes.toLowerCase().includes(query));
  });

  return (
    <div>
      <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 className="title">My Collection</h1>
        <p className="subtitle">持っている香水の管理と新しい香水の追加</p>
      </header>

      {/* あなたのコレクションセクション */}
      <section className="glass-panel" style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Library size={28} color="#38bdf8" /> あなたのコレクション ({myPerfumes.length})
        </h2>
        
        {myPerfumes.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {myPerfumes.map(mp => (
              <div key={mp.id} style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
                <div style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: '700', marginBottom: '0.2rem' }}>
                  {mp.perfumes?.brand_jp || mp.perfumes?.brand}
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fff', marginBottom: '0.2rem' }}>
                  {mp.perfumes?.name_jp || mp.perfumes?.name}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '1rem' }}>
                  {mp.perfumes?.name}
                </div>
                
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1rem' }}>{mp.perfumes?.description}</p>
                
                {mp.perfumes?.notes && (
                  <div style={{ fontSize: '0.75rem', color: '#38bdf8', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Info size={14} /> {mp.perfumes?.notes}
                  </div>
                )}
                
                <button 
                  onClick={() => removeFromMyPerfumes(mp.id)}
                  style={{ 
                    position: 'absolute', top: '1.2rem', right: '1.2rem', 
                    background: 'none', border: 'none', color: '#ef4444', 
                    cursor: 'pointer', opacity: '0.6', transition: 'opacity 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.opacity = '1'}
                  onMouseOut={(e) => e.currentTarget.style.opacity = '0.6'}
                  title="リストから削除"
                >
                  <Trash2 size={18} />
                </button>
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
          <Search size={24} color="#a855f7" /> 香水を探して追加
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <input 
            type="text" 
            placeholder="ブランド名、香水名（日本語・英語どちらでもOK）で検索..." 
            className="input-field"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.2rem' }}>
          {filteredPerfumes.length > 0 ? filteredPerfumes.map(perfume => {
            const isOwned = myPerfumes.some(mp => mp.perfumes?.id === perfume.id);
            return (
              <div key={perfume.id} style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: '600', marginBottom: '0.2rem' }}>
                    {perfume.brand_jp || perfume.brand}
                  </div>
                  <div style={{ fontWeight: '800', fontSize: '1.1rem', color: '#fff' }}>
                    {perfume.name_jp || perfume.name}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.8rem' }}>
                    {perfume.name}
                  </div>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: '1.4', marginBottom: '1rem' }}>{perfume.description}</p>
                </div>
                <button 
                  onClick={() => !isOwned && addToMyPerfumes(perfume.id)}
                  style={{ 
                    marginTop: '0.5rem', padding: '0.6rem', borderRadius: '8px', border: 'none',
                    background: isOwned ? 'rgba(34, 197, 94, 0.1)' : 'rgba(56, 189, 248, 0.1)',
                    color: isOwned ? '#4ade80' : '#38bdf8',
                    cursor: isOwned ? 'default' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                    fontWeight: '600', transition: 'all 0.2s', fontSize: '0.9rem'
                  }}
                >
                  {isOwned ? <><Check size={16}/> 登録済み</> : <><Plus size={16}/> 追加</>}
                </button>
              </div>
            )
          }) : (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: '#64748b' }}>
              条件に合う香水が見つかりませんでした。
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
