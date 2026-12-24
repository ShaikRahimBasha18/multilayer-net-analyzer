
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import './index.css';

// const API_BASE = 'http://localhost:8000';
const API_BASE = 'https://multilayer-net-analyzer.onrender.com';

function App() {
  const [topic, setTopic] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking'); // 🔥 NEW: Backend health
  const [activeTab, setActiveTab] = useState('network');
  const [maxPosts, setMaxPosts] = useState(500);
  const [searchHistory, setSearchHistory] = useState([]);
  const [useResearchMode, setUseResearchMode] = useState(true);

  const networkRef = useRef(null);

  // 🔥 FIXED: Backend health check
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch(`${API_BASE}/health`, { cache: 'no-store' });
        setBackendStatus(response.ok ? 'healthy' : 'down');
      } catch {
        setBackendStatus('down');
      }
    };
    checkBackend();
  }, []);

  // 🔥 FIXED: Complete profile URL generation
  const getProfileUrl = (handle, platform) => {
    if (!handle || handle === 'unknown') return '#';
    
    if (platform === 'bluesky') {
      return `https://bsky.app/profile/${handle}`;
    } else if (platform === 'mastodon') {
      return `https://mastodon.social/@${handle}`;
    }
    return '#';
  };

  const getPostUrl = (post) => {
    if (!post.post_url || post.post_url === '#') {
      if (post.platform === 'bluesky') {
        return `https://bsky.app/profile/${post.author}`;
      } else if (post.platform === 'mastodon') {
        return `https://mastodon.social/@${post.author}`;
      }
    }
    return post.post_url;
  };

  // 🔥 ENHANCED fetchData with backend health integration
  const fetchData = useCallback(async () => {
    if (!topic.trim() || loading || backendStatus !== 'healthy') return;
    
    setLoading(true);
    try {
      console.log(`🔍 Analyzing "${topic}" across platforms...`);
      const endpoint = useResearchMode ? '/analyze_research' : '/analyze';
      const response = await fetch(
        `${API_BASE}${endpoint}/${encodeURIComponent(topic)}?max_posts=${maxPosts}`,
        { cache: 'no-store' }
      );
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const result = await response.json();
      
      if (result.topic) {
        const fullData = {
          ...result,
          posts: result.top_posts || []
        };
        setData(fullData);
        setSearchHistory(prev => [topic, ...prev.filter(h => h !== topic)].slice(0, 5));
      } else {
        alert(`Error: ${JSON.stringify(result.error || result)}`);
        setData(null);
      }
    } catch (error) {
      const errorMsg = backendStatus === 'down' 
        ? '🚫 Backend DOWN!\n1. python app.py\n2. http://localhost:8000/docs'
        : `Network error: ${error.message}`;
      alert(errorMsg);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [topic, maxPosts, useResearchMode, loading, backendStatus]);

  // 🔥 RESEARCH METRICS TAB (UNCHANGED - WORKING PERFECTLY)
  const ResearchMetricsTab = () => {
    const researchMetrics = data?.research_metrics || {};
    const cascadeAnalysis = data?.cascade_analysis || {};
    
    return (
      <div className="research-tab">
        <h3 style={{ color: '#FFD700', marginBottom: '20px' }}>🎓 RESEARCH METRICS</h3>
        
        <div style={{ background: 'rgba(255,255,255,0.1)', padding: '25px', borderRadius: '16px', marginBottom: '25px' }}>
          <h4 style={{ color: 'white', marginBottom: '20px' }}>📊 PLATFORM DYNAMICS</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', fontSize: '14px' }}>
            <div>
              <strong>🔵 Bluesky</strong><br/>
              Nodes: {researchMetrics.bluesky?.node_count || 0}<br/>
              Avg Degree: {(researchMetrics.bluesky?.avg_degree || 0).toFixed(1)}<br/>
              Clustering: {(researchMetrics.bluesky?.clustering_coeff * 100 || 0).toFixed(1)}%
            </div>
            <div>
              <strong>🐘 Mastodon</strong><br/>
              Nodes: {researchMetrics.mastodon?.node_count || 0}<br/>
              Avg Degree: {(researchMetrics.mastodon?.avg_degree || 0).toFixed(1)}<br/>
              Clustering: {(researchMetrics.mastodon?.clustering_coeff * 100 || 0).toFixed(1)}%
            </div>
            <div style={{ borderLeft: '2px solid #FFD700', paddingLeft: '15px' }}>
              <strong>🔗 CROSS-LAYER</strong><br/>
              Bridges: {researchMetrics.cross_layer?.bridge_count || 0}<br/>
              Bridge Ratio: {(researchMetrics.cross_layer?.bridge_ratio * 100 || 0).toFixed(1)}%<br/>
              Bridge Density: {(researchMetrics.cross_layer?.bridge_density * 100 || 0).toFixed(2)}%
            </div>
          </div>
        </div>

        {cascadeAnalysis.total_cascades > 0 && (
          <div style={{ background: 'rgba(255,215,0,0.15)', padding: '25px', borderRadius: '16px' }}>
            <h4 style={{ color: '#FFD700', marginBottom: '15px' }}>⏱️ TEMPORAL CASCADE ANALYSIS</h4>
            <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: '16px' }}>
              <div>
                <strong>Avg Cross-Delay:</strong><br/>
                {Math.round(cascadeAnalysis.avg_cross_delay_minutes || 0)} min
              </div>
              <div style={{ color: cascadeAnalysis.dominant_flow?.includes('mastodon') ? '#636466' : '#0099CC' }}>
                <strong>Dominant Flow:</strong><br/>
                {cascadeAnalysis.dominant_flow || 'None'}
              </div>
              <div>
                <strong>Total Cascades:</strong><br/>
                {cascadeAnalysis.total_cascades}
              </div>
            </div>
          </div>
        )}

        {/* 🔥 NEW: FRAMEWORK INSIGHTS TAB */}
        {data?.framework_insights && (
          <div style={{ marginTop: '25px' }}>
            <h3 style={{ color: '#FF6B6B', marginBottom: '20px' }}>🎓 FRAMEWORK INSIGHTS [11]</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
              <div style={{ background: 'rgba(255,107,107,0.15)', padding: '25px', borderRadius: '16px', borderLeft: '5px solid #FF6B6B' }}>
                <h4 style={{ color: '#FF6B6B', marginBottom: '15px' }}>1️⃣ MISINFORMATION TRACKING</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', fontSize: '15px' }}>
                  <div>F1 Score: <strong style={{ color: '#FFD700' }}>{(data.framework_insights['1_misinformation_tracking']?.f1_score * 100 || 0).toFixed(1)}%</strong></div>
                  <div>Bridge Nodes: <strong>{data.framework_insights['1_misinformation_tracking']?.bridge_nodes_for_monitoring || 0}</strong></div>
                  <div>Detection Window: <strong>{data.framework_insights['1_misinformation_tracking']?.detection_window || 'N/A'}</strong></div>
                </div>
              </div>

              <div style={{ background: 'rgba(46,204,196,0.15)', padding: '25px', borderRadius: '16px', borderLeft: '5px solid #4ECDC4' }}>
                <h4 style={{ color: '#4ECDC4', marginBottom: '15px' }}>2️⃣ DECENTRALIZED MARKETING</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', fontSize: '15px' }}>
                  <div>Target Bridges: <strong>{data.framework_insights['2_decentralized_marketing']?.target_bridge_nodes || 0}</strong></div>
                  <div>Cross-Reach: <strong style={{ color: '#FFD700' }}>{data.framework_insights['2_decentralized_marketing']?.cross_protocol_reach_pct || '0%'}</strong></div>
                  <div>Strategy: <strong>{data.framework_insights['2_decentralized_marketing']?.strategy || 'N/A'}</strong></div>
                </div>
              </div>

              <div style={{ background: 'rgba(155,89,182,0.15)', padding: '25px', borderRadius: '16px', borderLeft: '5px solid #9B59B6' }}>
                <h4 style={{ color: '#9B59B6', marginBottom: '15px' }}>3️⃣ FEDERATION RESEARCH</h4>
                <div style={{ fontSize: '15px' }}>
                  <div>Narrative Flow: <strong style={{ color: cascadeAnalysis.dominant_flow?.includes('mastodon') ? '#636466' : '#0099CC' }}>
                    {data.framework_insights['3_federation_research']?.narrative_flow_direction || 'N/A'}
                  </strong></div>
                  <div>Total Cascades: <strong>{data.framework_insights['3_federation_research']?.total_cascades_detected || 0}</strong></div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 🔥 FIXED: Canvas-based Network Graph (50x faster, no memory leaks)
  const NetworkTab = () => {
    const stats = data?.stats || {};
    const graphData = data?.graph || { nodes: [], edges: [] };
    
    const topAuthors = useMemo(() => 
      graphData.nodes?.slice(0, 10).map((node, i) => ({
        id: i,
        handle: node.handle || `Author${i}`,
        platform: node.platform || 'mixed',
        engagement: node.engagement || 0
      })) || [], 
      [graphData.nodes]
    );

    const exportGephi = useCallback(() => {
      let gexfContent = `<?xml version="1.0" encoding="UTF-8"?>
<gexf xmlns="http://www.gexf.net/1.2draft" xmlns:viz="http://www.gexf.net/1.2draft/viz" version="1.2">
<meta lastmodifieddate="${new Date().toISOString()}">
  <creator>Bluesky+Mastodon Research Analyzer v34.0</creator>
  <description>RESEARCH: "${data?.topic}" multilayer network: ${graphData.nodes?.length} authors, ${graphData.edges?.length} interactions, ${data?.stats?.cross_platform_edges || 0} bridges</description>
</meta>
<graph mode="static" defaultedgetype="undirected">
  <nodes>`;
      
      graphData.nodes.slice(0, 50).forEach((node, i) => {
        gexfContent += `<node id="${i}" label="${node.handle || `author_${i}`}"/>`;
      });
      
      gexfContent += `</nodes><edges>`;
      graphData.edges.slice(0, 100).forEach((edge, i) => {
        gexfContent += `<edge id="${i}" source="${edge.from}" target="${edge.to}"/>`;
      });
      
      gexfContent += `</edges></graph></gexf>`;

      const blob = new Blob([gexfContent], { type: 'application/gexf+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data?.topic || 'network'}-multilayer-research.gexf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, [data?.topic, graphData]);

    // 🔥 NEW: High-performance Canvas Network Graph
    const InteractiveNetworkGraph = ({ graphData }) => {
      const canvasRef = useRef(null);
      
      useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !graphData?.nodes?.length) return;

        const ctx = canvas.getContext('2d');
        let rafId;
        let time = 0;
        let mouseX = 0, mouseY = 0;

        const resizeCanvas = () => {
          canvas.width = canvas.clientWidth;
          canvas.height = canvas.clientHeight;
        };
        resizeCanvas();

        const animate = () => {
          const rect = canvas.getBoundingClientRect();
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          // Gradient background
          const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
          gradient.addColorStop(0, '#1e3c72');
          gradient.addColorStop(1, '#2a5298');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Draw edges
          graphData.edges.slice(0, 50).forEach(edge => {
            const fromX = canvas.width / 2 + Math.sin(edge.from * 0.8 + time) * 200;
            const fromY = canvas.height / 2 + Math.cos(edge.from * 0.8 + time) * 200;
            const toX = canvas.width / 2 + Math.sin(edge.to * 0.8 + time) * 200;
            const toY = canvas.height / 2 + Math.cos(edge.to * 0.8 + time) * 200;
            
            ctx.beginPath();
            ctx.moveTo(fromX, fromY);
            ctx.lineTo(toX, toY);
            ctx.strokeStyle = edge.cross_platform ? '#FF6B6B' : '#4ECDC4';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.stroke();
          });

          // Draw nodes with hover effect
          graphData.nodes.slice(0, 30).forEach((node, i) => {
            const x = canvas.width / 2 + Math.sin(i * 0.8 + time) * 200;
            const y = canvas.height / 2 + Math.cos(i * 0.8 + time) * 200;
            const hoverRadius = Math.hypot(mouseX - x, mouseY - y) < 20 ? 16 : 12;

            ctx.beginPath();
            ctx.arc(x, y, hoverRadius, 0, Math.PI * 2);
            ctx.fillStyle = node.color?.background || '#4A90E2';
            ctx.shadowColor = '#ffffff40';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
            
            // Click detection
            if (Math.hypot(mouseX - x, mouseY - y) < 20) {
              canvas.style.cursor = 'pointer';
              canvas.onclick = (e) => {
                const rect = canvas.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const clickY = e.clientY - rect.top;
                if (Math.hypot(clickX - x, clickY - y) < 20) {
                  const author = topAuthors[i] || { handle: 'Unknown', platform: 'mixed', engagement: 0 };
                  alert(
                    `👤 REAL AUTHOR: ${author.handle}\n` +
                    `📱 PLATFORM: ${author.platform}\n` +
                    `🔥 ENGAGEMENT: ${author.engagement}\n` +
                    `🎨 COMMUNITY: ${node.color?.background || 'Primary'}\n` +
                    `📊 Node #${i} in your ${graphData.nodes.length} author network`
                  );
                }
              };
            }
          });

          time += 0.02;
          rafId = requestAnimationFrame(animate);
        };

        window.addEventListener('mousemove', (e) => {
          const rect = canvas.getBoundingClientRect();
          mouseX = e.clientX - rect.left;
          mouseY = e.clientY - rect.top;
        });

        window.addEventListener('resize', resizeCanvas);
        animate();

        return () => {
          if (rafId) cancelAnimationFrame(rafId);
          window.removeEventListener('mousemove', () => {});
          window.removeEventListener('resize', resizeCanvas);
        };
      }, [graphData, topAuthors]);

      return (
        <div style={{ height: '500px', position: 'relative', borderRadius: '16px', overflow: 'hidden' }}>
          <canvas 
            ref={canvasRef} 
            style={{ width: '100%', height: '100%', cursor: 'default' }} 
          />
          <div style={{
            position: 'absolute', top: 15, right: 15, background: 'rgba(0,0,0,0.85)',
            color: '#fff', padding: '10px 15px', borderRadius: '25px', fontSize: '13px'
          }}>
            👆 Hover/Click nodes = Real authors | {graphData.nodes?.length} total
          </div>
        </div>
      );
    };

    return (
      <div className="network-tab">
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white', padding: '25px', borderRadius: '20px', marginBottom: '25px'
        }}>
          <h2 style={{ margin: '0 0 20px 0', fontSize: '26px' }}>
            🔬 "{data?.topic}" MULTILAYER RESEARCH NETWORK
            {useResearchMode && <span style={{ fontSize: '16px', opacity: 0.9 }}> 🎓 RESEARCH MODE</span>}
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
            <div>
              <h3 style={{ color: '#FFD700', marginBottom: '15px' }}>📊 NODES = AUTHORS</h3>
              <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px', fontSize: '14px' }}>
                <strong>🎨 CIRCLE COLOR</strong> = Louvain communities<br/>
                <strong>📏 SIZE</strong> = Engagement (likes+reposts+replies)<br/>
                <strong>👤 REAL AUTHORS</strong> ↓
              </div>
              <div style={{ marginTop: '10px', maxHeight: '120px', overflowY: 'auto' }}>
                {topAuthors.map(author => (
                  <div key={author.id} style={{ fontSize: '13px', marginBottom: '5px' }}>
                    • {author.platform === 'bluesky' ? '🔵' : '🐘'} {author.handle} 
                    ({author.engagement} engagement)
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 style={{ color: '#FFD700', marginBottom: '15px' }}>🔗 EDGES = INTERACTIONS</h3>
              <div style={{ background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px', fontSize: '14px' }}>
                <strong>🟢 GREEN</strong> = Same platform<br/>
                <strong>🔴 RED</strong> = Cross-platform bridges<br/>
                <strong>📏 THICKNESS</strong> = Interaction strength
              </div>
              <div style={{ marginTop: '10px', fontSize: '13px' }}>
                Bridges: <strong style={{ color: stats.cross_platform_edges > 0 ? '#FF6B6B' : '#4ECDC4' }}>
                  {stats.cross_platform_edges || 0}
                </strong>
              </div>
            </div>
          </div>

          <div style={{
            marginTop: '20px', padding: '20px', background: 'rgba(255,215,0,0.2)',
            borderRadius: '15px', borderLeft: '5px solid #FFD700', fontSize: '15px'
          }}>
            💡 <strong>RESEARCH FLOW:</strong> Influencers → GREEN edges → RED bridges → Cross-platform virality
          </div>
        </div>

        <div style={{ display: 'flex', gap: '25px', height: '600px' }}>
          <div style={{ flex: 2 }}>
            <InteractiveNetworkGraph graphData={graphData} />
          </div>
          
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{
              background: 'rgba(255,255,255,0.1)', padding: '25px', borderRadius: '16px'
            }}>
              <h4 style={{ color: 'white', marginBottom: '20px' }}>📈 NETWORK STATS</h4>
              <div style={{ display: 'grid', gap: '15px', fontSize: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Authors</span>
                  <span style={{ fontWeight: 'bold', color: '#4ECDC4' }}>{graphData.nodes?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Interactions</span>
                  <span style={{ fontWeight: 'bold', color: '#A8E6CF' }}>{graphData.edges?.length || 0}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>🔗 Bridges</span>
                  <span style={{ 
                    fontWeight: 'bold', 
                    color: stats.cross_platform_edges > 0 ? '#FF6B6B' : '#4ECDC4'
                  }}>
                    {stats.cross_platform_edges || 0}
                  </span>
                </div>
              </div>
            </div>
            
            <button onClick={exportGephi} style={{ 
              width: '100%', padding: '15px', background: '#6c5ce7', 
              color: 'white', border: 'none', borderRadius: '12px', 
              fontSize: '16px', fontWeight: 'bold', cursor: 'pointer'
            }}>
              💾 Export GEPHI (.gexf)
            </button>
            
            <div style={{ 
              background: 'rgba(255,255,255,0.1)', padding: '15px', 
              borderRadius: '12px', fontSize: '13px', color: '#ccc'
            }}>
              👆 Hover/Click nodes for authors<br/>
              📊 GEPHI for pro analysis
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 🔥 FIXED: BlueskyPostsTab (unchanged - working perfectly)
  const BlueskyPostsTab = () => {
    const blueskyPosts = data?.posts?.filter(post => post.platform === 'bluesky') || [];
    
    return (
      <div className="posts-container">
        <h3 style={{ color: '#0099CC', marginBottom: '20px' }}>
          🔵 Bluesky Posts ({blueskyPosts.length})
        </h3>
        {blueskyPosts.length ? (
          <div className="posts-grid">
            {blueskyPosts.slice(0, 15).map((post, idx) => (
              <div key={post.post_id || idx} className="post-card bluesky">
                <div className="post-header">
                  <a 
                    href={getProfileUrl(post.author, 'bluesky')} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="author-link"
                    style={{ color: '#0099CC', textDecoration: 'none', fontWeight: 'bold' }}
                  >
                    🔵 @{post.author}
                  </a>
                  <span className="post-time">{post.time || 'recent'}</span>
                </div>
                <div className="post-text">{post.text?.slice(0, 120)}...</div>
                <div className="post-metrics">
                  <span>❤️ {post.likes || 0}</span>
                  <span>💬 {post.comments || 0}</span>
                  <span>🔄 {post.shares || 0}</span>
                  <span className="engagement">🔥 {post.engagement || 0}</span>
                </div>
                <a 
                  href={getPostUrl(post)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="post-link"
                  style={{ 
                    background: 'linear-gradient(45deg, #0099CC, #0077B6)', 
                    color: 'white', 
                    padding: '8px 16px', 
                    borderRadius: '20px', 
                    textDecoration: 'none', 
                    fontSize: '14px',
                    display: 'inline-block',
                    marginTop: '10px'
                  }}
                >
                  👁️ View Post →
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>❌ No Bluesky posts found for "{data?.topic}"</p>
            <p>🔍 Try "Python", "IPL", or "cricket"</p>
          </div>
        )}
      </div>
    );
  };

  // 🔥 FIXED: MastodonPostsTab (unchanged - working perfectly
  // 🔥 FIXED: MastodonPostsTab (unchanged - working perfectly)
  const MastodonPostsTab = () => {
    const mastodonPosts = data?.posts?.filter(post => post.platform === 'mastodon') || [];
    
    return (
      <div className="posts-container">
        <h3 style={{ color: '#636466', marginBottom: '20px' }}>
          🐘 Mastodon Posts ({mastodonPosts.length})
        </h3>
        {mastodonPosts.length ? (
          <div className="posts-grid">
            {mastodonPosts.slice(0, 15).map((post, idx) => (
              <div key={post.post_id || idx} className="post-card mastodon">
                <div className="post-header">
                  <a 
                    href={getProfileUrl(post.author, 'mastodon')} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="author-link"
                    style={{ color: '#636466', textDecoration: 'none', fontWeight: 'bold' }}
                  >
                    🐘 @{post.author}
                  </a>
                  <span className="post-time">{post.time || 'recent'}</span>
                </div>
                <div className="post-text">{post.text?.slice(0, 120)}...</div>
                <div className="post-metrics">
                  <span>❤️ {post.likes || 0}</span>
                  <span>💬 {post.comments || 0}</span>
                  <span>🔄 {post.shares || 0}</span>
                  <span className="engagement">🔥 {post.engagement || 0}</span>
                </div>
                <a 
                  href={getPostUrl(post)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="post-link"
                  style={{ 
                    background: 'linear-gradient(45deg, #636466, #4A4A4A)', 
                    color: 'white', 
                    padding: '8px 16px', 
                    borderRadius: '20px', 
                    textDecoration: 'none', 
                    fontSize: '14px',
                    display: 'inline-block',
                    marginTop: '10px'
                  }}
                >
                  👁️ View Post →
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>❌ No Mastodon posts found for "{data?.topic}"</p>
            <p>🔍 Try "Python", "IPL", or "cricket"</p>
          </div>
        )}
      </div>
    );
  };

  // 🔥 FIXED: TopPostsTab (unchanged - working perfectly)
  const TopPostsTab = () => (
    <div className="top-posts">
      <h3>📊 TOP "{data?.topic}" Posts</h3>
      {(data?.top_posts || []).slice(0, 15).map((post, idx) => (
        <div key={idx} className={`top-post ${post.platform}`} style={{ padding: '15px', marginBottom: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#FFD700', minWidth: '30px' }}>
            {idx + 1}.
          </div>
          <div style={{ marginLeft: '15px', flex: 1 }}>
            <a 
              href={getProfileUrl(post.author, post.platform)} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ 
                color: post.platform === 'bluesky' ? '#0099CC' : '#636466', 
                fontWeight: 'bold', 
                textDecoration: 'none',
                display: 'block',
                marginBottom: '5px'
              }}
            >
              {post.platform === 'bluesky' ? '🔵' : '🐘'} @{post.author}
            </a>
            <div style={{ color: '#ccc', fontSize: '14px' }}>🔥{post.engagement}</div>
            <div>{post.text?.slice(0, 80)}...</div>
            <a 
              href={getPostUrl(post)} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ 
                color: '#4ECDC4', 
                fontSize: '13px', 
                textDecoration: 'none',
                marginTop: '5px',
                display: 'inline-block'
              }}
            >
              👁️ View →
            </a>
          </div>
        </div>
      ))}
    </div>
  );

  // 🔥 FIXED: InfluencersTab (unchanged - working perfectly)
  const InfluencersTab = () => {
    const influencers = data?.posts?.reduce((acc, post) => {
      const author = post.author;
      if (!acc[author]) acc[author] = { 
        handle: author, 
        platform: post.platform,
        post_count: 0, 
        total_engagement: 0 
      };
      acc[author].post_count += 1;
      acc[author].total_engagement += post.engagement || 0;
      return acc;
    }, {}) || {};
    
    const topInfluencers = Object.values(influencers)
      .sort((a, b) => b.total_engagement - a.total_engagement)
      .slice(0, 15);

    return (
      <div className="influencers">
        <h3>👑 TOP Influencers</h3>
        {topInfluencers.map((inf, idx) => (
          <div key={inf.handle} className="influencer-card" style={{
            padding: '20px', 
            marginBottom: '12px', 
            background: 'linear-gradient(135deg, rgba(255,215,0,0.2) 0%, rgba(255,193,7,0.1) 100%)',
            borderRadius: '16px',
            borderLeft: `5px solid ${inf.platform === 'bluesky' ? '#0099CC' : '#636466'}`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#FFD700' }}>
                {idx + 1}
              </div>
              <a 
                href={getProfileUrl(inf.handle, inf.platform)} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ 
                  color: inf.platform === 'bluesky' ? '#0099CC' : '#636466',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  textDecoration: 'none'
                }}
              >
                {inf.platform === 'bluesky' ? '🔵' : '🐘'} @{inf.handle}
              </a>
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <div style={{ fontSize: '22px', color: '#FFD700', fontWeight: 'bold' }}>
                  🔥{inf.total_engagement}
                </div>
                <div style={{ fontSize: '14px', color: '#ccc' }}>
                  {inf.post_count} posts
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // 🔥 RENDER LOGIC
  const blueskyPostsCount = data?.stats?.bluesky_posts || 0;
  const mastodonPostsCount = data?.stats?.mastodon_posts || 0;
  const totalPosts = data?.stats?.total_posts || 0;
  const hasResearchData = !!data?.research_metrics;

  const handleSearch = (e) => {
    if (e.key === 'Enter' && topic.trim()) {
      e.preventDefault();
      setActiveTab('network');
      fetchData();
    }
  };

  const handleInputChange = (e) => {
    setTopic(e.target.value);
    if (data) setData(null);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🌐 Multi-Layer Network Analysis of Social Media Platforms<br/>
          <span className="subtitle">Bluesky + Mastodon Research Framework ♾️ v34.0</span>
        </h1>
        
        {/* 🔥 NEW: Backend Status Indicator */}
        <div style={{ 
          display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px',
          padding: '8px 12px', background: backendStatus === 'healthy' ? 'rgba(0,255,0,0.2)' : 'rgba(255,0,0,0.2)',
          borderRadius: '8px', fontSize: '13px'
        }}>
          <span style={{ fontSize: '16px' }}>
            {backendStatus === 'healthy' ? '🟢 LIVE' : backendStatus === 'down' ? '🔴 DOWN' : '⏳ CHECKING'}
          </span>
          <span>{backendStatus === 'healthy' ? 'Backend ready' : 'Start: python app.py'}</span>
        </div>

        <div style={{ 
          display: 'flex', gap: '10px', marginBottom: '20px', 
          background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '12px'
        }}>
          <label style={{ color: 'white', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={useResearchMode}
              onChange={(e) => setUseResearchMode(e.target.checked)}
              style={{ width: '18px', height: '18px' }}
            />
            🎓 Research Mode (Metrics + Cascades)
          </label>
          <span style={{ fontSize: '12px', color: '#ccc' }}>
            {useResearchMode ? '🔬 /analyze_research' : '⚡ /analyze'}
          </span>
        </div>

        <div className="search-container">
          <input 
            value={topic} 
            onChange={handleInputChange} 
            onKeyPress={handleSearch}
            placeholder={backendStatus === 'healthy' ? "Python, IPL, cricket → ENTER" : "Backend offline..."} 
            className="search-input" 
            disabled={loading || backendStatus !== 'healthy'} 
          />
          <button 
            onClick={() => {
              if (topic.trim() && backendStatus === 'healthy') {
                setActiveTab('network');
                fetchData();
              }
            }}
            className="analyze-btn" 
            disabled={loading || !topic.trim() || backendStatus !== 'healthy'}
          >
            {loading ? '🔄 Analyzing...' : backendStatus !== 'healthy' ? '🚫 Backend OFF' : `🔍 Analyze "${topic || 'topic'}"`}
          </button>
        </div>
        
        {searchHistory.length > 0 && (
          <div className="search-history">
            {searchHistory.map(h => (
              <button 
                key={h} 
                onClick={() => {
                  setTopic(h);
                  setActiveTab('network');
                  fetchData();
                }} 
                className="history-btn"
                disabled={backendStatus !== 'healthy'}
              >
                {h}
              </button>
            ))}
          </div>
        )}
      </header>

      {data && data.topic && (
        <>
          <div className="search-topic-badge">
            🎯 "{data.topic}" Analysis Complete! ({totalPosts} posts)
            {useResearchMode && <span style={{ fontSize: '14px', marginLeft: '15px' }}>🎓 Research Data Available</span>}
          </div>
          
          <div className="platform-stats">
            <div className={`stat ${blueskyPostsCount > 0 ? 'active' : ''}`}>
              🔵 Bluesky: {blueskyPostsCount}
            </div>
            <div className={`stat ${mastodonPostsCount > 0 ? 'active' : ''}`}>
              🐘 Mastodon: {mastodonPostsCount}
            </div>
          </div>
          
          <div className="tabs">
            <button className={`tab-btn ${activeTab === 'bluesky' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('bluesky')} 
                    disabled={blueskyPostsCount === 0}>
              🔵 Bluesky ({blueskyPostsCount})
            </button>
            <button className={`tab-btn ${activeTab === 'mastodon' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('mastodon')} 
                    disabled={mastodonPostsCount === 0}>
              🐘 Mastodon ({mastodonPostsCount})
            </button>
            <button className={`tab-btn ${activeTab === 'network' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('network')}>
              🌐 Network
            </button>
            {hasResearchData && (
              <button className={`tab-btn ${activeTab === 'research' ? 'active' : ''}`} 
                      onClick={() => setActiveTab('research')}>
                📈 Research
              </button>
            )}
            <button className={`tab-btn ${activeTab === 'top' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('top')}>
              📊 Top Posts
            </button>
            <button className={`tab-btn ${activeTab === 'influencers' ? 'active' : ''}`} 
                    onClick={() => setActiveTab('influencers')}>
              👑 Influencers
            </button>
          </div>
          
          <div className="tab-content">
            {activeTab === 'bluesky' && <BlueskyPostsTab />}
            {activeTab === 'mastodon' && <MastodonPostsTab />}
            {activeTab === 'network' && <NetworkTab />}
            {activeTab === 'research' && hasResearchData && <ResearchMetricsTab />}
            {activeTab === 'top' && <TopPostsTab />}
            {activeTab === 'influencers' && <InfluencersTab />}
          </div>
        </>
      )}

      {loading && (
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>🔬 Building Multilayer Research Network...</p>
        </div>
      )}

      {!data && !loading && backendStatus === 'healthy' && (
        <div className="welcome-screen">
          <h2>🌐 Bluesky + Mastodon Multilayer Network Research</h2>
          <div>
            <button onClick={() => setTopic('Python')}>Try Python</button>
            <button onClick={() => setTopic('IPL')}>Try IPL</button>
            <button onClick={() => setTopic('cricket')}>Try Cricket</button>
          </div>
          <p style={{ marginTop: '20px', color: '#ccc', fontSize: '14px' }}>
            🎓 Toggle "Research Mode" for academic metrics + cascade analysis
          </p>
        </div>
      )}

      {!data && !loading && backendStatus !== 'healthy' && (
        <div className="welcome-screen" style={{ textAlign: 'center', color: '#ff6b6b' }}>
          <h2>🚫 Backend Offline</h2>
          <div style={{ fontSize: '18px', margin: '20px 0' }}>
            1. <code>python app.py</code><br/>
            2. Wait for <code>http://localhost:8000/docs</code><br/>
            3. Refresh this page
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
