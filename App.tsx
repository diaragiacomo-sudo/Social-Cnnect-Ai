import React, { useState, useEffect, useMemo } from 'react';
import { 
  Home, 
  User as UserIcon, 
  LogOut, 
  MessageSquare, 
  Heart, 
  Share2, 
  Send, 
  Image as ImageIcon, 
  Sparkles,
  MoreHorizontal,
  Search,
  Bell,
  X,
  Users,
  Flag,
  Video,
  Settings,
  ShieldAlert,
  HelpCircle,
  BrainCircuit,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Trophy,
  Zap,
  Crown,
  BarChart,
  CloudSun,
  Calendar as CalendarIcon,
  BookOpen,
  Globe,
  Smile,
  Film
} from 'lucide-react';
import { User, Post, Comment, PageView, Page, Message, Quiz, QuizQuestion, UserPlan, Mood, BlogPost } from './types';
import { MOCK_USERS, INITIAL_POSTS, MOCK_QUIZZES, PLAN_LIMITS, MOODS, LANGUAGES, MOCK_BLOG_POSTS } from './constants';
import { enhancePostContent, suggestReply } from './services/geminiService';
import { Button } from './components/Button';

// --- Components ---

const Header = ({ currentUser, onLogout, setView, currentView, language, setLanguage }: { currentUser: User | null, onLogout: () => void, setView: (v: PageView) => void, currentView: PageView, language: string, setLanguage: (l: string) => void }) => {
  const [showLangMenu, setShowLangMenu] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView(PageView.FEED)}>
            <div className="bg-blue-600 rounded-lg p-1.5">
              <Share2 className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 hidden sm:block">
              SocialConnect
            </span>
          </div>

          {currentUser && (
            <nav className="hidden md:flex space-x-1 overflow-x-auto">
              <button onClick={() => setView(PageView.FEED)} className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${currentView === PageView.FEED ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700'}`}><Home className="h-5 w-5 mr-1.5" /> Home</button>
              <button onClick={() => setView(PageView.PAGES)} className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${currentView === PageView.PAGES ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700'}`}><Users className="h-5 w-5 mr-1.5" /> Gruppi</button>
              <button onClick={() => setView(PageView.BLOG)} className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${currentView === PageView.BLOG ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700'}`}><BookOpen className="h-5 w-5 mr-1.5" /> Blog</button>
              <button onClick={() => setView(PageView.MESSAGES)} className={`flex items-center px-3 py-2 rounded-md text-sm font-medium ${currentView === PageView.MESSAGES ? 'text-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700'}`}><MessageSquare className="h-5 w-5 mr-1.5" /> Chat</button>
            </nav>
          )}

          <div className="flex items-center gap-4">
            {currentUser ? (
              <>
                 <div className="relative">
                  <button onClick={() => setShowLangMenu(!showLangMenu)} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors flex items-center gap-1">
                    <Globe className="h-5 w-5" />
                    <span className="text-xs uppercase font-semibold">{language}</span>
                  </button>
                  {showLangMenu && (
                    <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                      {LANGUAGES.map(lang => (
                        <button 
                          key={lang.code}
                          onClick={() => { setLanguage(lang.code); setShowLangMenu(false); }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {currentUser.plan === 'FREE' && (
                  <button onClick={() => setView(PageView.PLANS)} className="hidden sm:flex bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full items-center gap-1 hover:shadow-md transition-shadow">
                    <Zap className="h-3 w-3" /> UPGRADE
                  </button>
                )}
                
                <button onClick={() => setView(PageView.PROFILE)} className="flex items-center gap-2 hover:bg-gray-50 p-1 pr-3 rounded-full transition-colors">
                  <img className="h-8 w-8 rounded-full border border-gray-200 object-cover" src={currentUser.avatarUrl} alt={currentUser.name} />
                </button>
                <button onClick={onLogout} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"><LogOut className="h-5 w-5" /></button>
              </>
            ) : (
              <span className="text-sm text-gray-500">Ospite</span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

const CreatePostCard = ({ currentUser, onPost, pageContext }: { currentUser: User, onPost: (content: string, imageUrl?: string, videoUrl?: string, mood?: Mood) => void, pageContext?: Page }) => {
  const [content, setContent] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [showImageInput, setShowImageInput] = useState(false);
  const [showVideoInput, setShowVideoInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [mood, setMood] = useState<Mood>('neutral');
  const [showMoods, setShowMoods] = useState(false);

  const handleEnhance = async () => {
    if (!content.trim()) return;
    setIsEnhancing(true);
    const enhanced = await enhancePostContent(content);
    setContent(enhanced);
    setIsEnhancing(false);
  };
  const handleSubmit = () => {
    if (!content.trim()) return;
    onPost(content, imageUrl || undefined, videoUrl || undefined, mood !== 'neutral' ? mood : undefined);
    setContent('');
    setImageUrl('');
    setVideoUrl('');
    setMood('neutral');
    setShowImageInput(false);
    setShowVideoInput(false);
  };

  return (
    <div className="bg-white rounded-xl shadow border border-gray-100 p-4 mb-6">
      <div className="flex gap-4">
        <img src={pageContext ? pageContext.imageUrl : currentUser.avatarUrl} alt="Avatar" className="h-10 w-10 rounded-full object-cover" />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm font-semibold text-gray-700">{currentUser.name}</span>
            {mood !== 'neutral' && (
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full flex items-center gap-1">
                si sente {MOODS[mood].label.toLowerCase()} {MOODS[mood].icon}
              </span>
            )}
          </div>
          
          <textarea className="w-full border-none focus:ring-0 text-lg resize-none placeholder-gray-400 min-h-[80px]" placeholder={pageContext ? `Scrivi nel gruppo ${pageContext.name}...` : `A cosa stai pensando?`} value={content} onChange={(e) => setContent(e.target.value)} />
          
          {showImageInput && (<div className="flex items-center gap-2 mb-3 bg-gray-50 p-2 rounded-lg"><input type="text" placeholder="URL immagine..." className="flex-1 bg-transparent border-none text-sm focus:ring-0" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} /><button onClick={() => setShowImageInput(false)} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button></div>)}
          {showVideoInput && (<div className="flex items-center gap-2 mb-3 bg-gray-50 p-2 rounded-lg"><input type="text" placeholder="URL video (mp4/webm)..." className="flex-1 bg-transparent border-none text-sm focus:ring-0" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} /><button onClick={() => setShowVideoInput(false)} className="text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button></div>)}

          {(imageUrl || videoUrl) && (
            <div className="mb-3 relative rounded-lg overflow-hidden h-40 bg-gray-100 border border-gray-200">
               {imageUrl && <img src={imageUrl} alt="Preview" className="w-full h-full object-cover opacity-80" />}
               {videoUrl && <div className="flex items-center justify-center h-full text-gray-400"><Film className="h-8 w-8" /></div>}
            </div>
          )}

          <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
            <div className="flex gap-2">
              <button onClick={() => setShowImageInput(!showImageInput)} className="p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600 rounded-full transition-colors flex items-center gap-2 text-sm"><ImageIcon className="h-5 w-5" /></button>
              <button onClick={() => setShowVideoInput(!showVideoInput)} className="p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600 rounded-full transition-colors flex items-center gap-2 text-sm"><Video className="h-5 w-5" /></button>
              
              <div className="relative">
                <button onClick={() => setShowMoods(!showMoods)} className={`p-2 rounded-full transition-colors flex items-center gap-2 text-sm ${mood !== 'neutral' ? 'text-yellow-600 bg-yellow-50' : 'text-gray-500 hover:bg-yellow-50 hover:text-yellow-600'}`}><Smile className="h-5 w-5" /></button>
                {showMoods && (
                  <div className="absolute top-full left-0 mt-2 bg-white shadow-lg rounded-lg border border-gray-100 p-2 z-10 w-40">
                    {Object.entries(MOODS).map(([key, val]) => (
                      <button key={key} onClick={() => { setMood(key as Mood); setShowMoods(false); }} className="w-full text-left px-2 py-1.5 hover:bg-gray-50 rounded flex items-center gap-2 text-sm">
                        <span>{val.icon}</span> {val.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button onClick={handleEnhance} disabled={!content.trim() || isEnhancing} className="p-2 text-purple-500 hover:bg-purple-50 hover:text-purple-600 rounded-full transition-colors flex items-center gap-2 text-sm disabled:opacity-50"><Sparkles className="h-5 w-5" /><span className="hidden sm:inline">AI Enhance</span></button>
            </div>
            <Button onClick={handleSubmit} disabled={!content.trim()} className="px-6 rounded-full">Pubblica</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PostItem = ({ post, users, pages, currentUser, onLike, onComment, onBlockUser }: { post: Post, users: Record<string, User>, pages: Page[], currentUser: User, onLike: (id: string) => void, onComment: (postId: string, text: string) => void, onBlockUser: (userId: string) => void }) => {
  const author = users[post.userId];
  const page = post.pageId ? pages.find(p => p.id === post.pageId) : null;
  if (currentUser.blockedUserIds.includes(post.userId)) return null;
  const isLiked = post.likes.includes(currentUser.id);
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const submitComment = (e?: React.FormEvent) => { e?.preventDefault(); if (!commentText.trim()) return; onComment(post.id, commentText); setCommentText(''); };
  const displayName = page ? page.name : (author?.name || 'Utente sconosciuto');
  const displayAvatar = page ? page.imageUrl : (author?.avatarUrl || 'https://via.placeholder.com/40');
  const displayHandle = page ? (page.type === 'GROUP' ? 'Gruppo' : 'Pagina') : author?.handle;
  
  return (
    <div className="bg-white rounded-xl shadow border border-gray-100 mb-6 overflow-hidden">
      <div className="p-4">
        <div className="flex justify-between items-start mb-3 relative">
          <div className="flex gap-3">
             <img src={displayAvatar} alt={displayName} className="h-10 w-10 rounded-full object-cover ring-2 ring-white" />
             <div>
               <div className="flex items-center gap-2">
                 <h3 className="font-bold text-gray-900 leading-tight">{displayName}</h3>
                 {post.mood && post.mood !== 'neutral' && (
                    <span className="text-xs bg-gray-50 text-gray-500 border border-gray-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                      {MOODS[post.mood].icon} {MOODS[post.mood].label}
                    </span>
                 )}
               </div>
               <p className="text-sm text-gray-500">{displayHandle} · {new Date(post.timestamp).toLocaleDateString()}</p>
             </div>
          </div>
          <button onClick={() => setShowOptions(!showOptions)} className="text-gray-400 hover:text-gray-600 rounded-full p-1 hover:bg-gray-100"><MoreHorizontal className="h-5 w-5" /></button>
          {showOptions && !page && author.id !== currentUser.id && (<div className="absolute right-0 top-8 bg-white shadow-lg rounded-lg border border-gray-100 py-1 z-10 w-48"><button onClick={() => { onBlockUser(author.id); setShowOptions(false); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"><ShieldAlert className="h-4 w-4" />Blocca utente</button></div>)}
        </div>
        <p className="text-gray-800 mb-4 whitespace-pre-wrap">{post.content}</p>
        
        {post.imageUrl && (<div className="mb-4 -mx-4 sm:mx-0 sm:rounded-lg overflow-hidden border border-gray-100"><img src={post.imageUrl} alt="Post content" className="w-full h-auto object-cover max-h-[500px]" /></div>)}
        
        {post.videoUrl && (
          <div className="mb-4 -mx-4 sm:mx-0 sm:rounded-lg overflow-hidden border border-gray-100 bg-black">
             <video src={post.videoUrl} controls className="w-full h-auto max-h-[500px]" />
          </div>
        )}

        <div className="flex items-center justify-between border-t border-gray-100 pt-3"><button onClick={() => onLike(post.id)} className={`flex items-center gap-2 ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}><Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} /><span>{post.likes.length}</span></button><button onClick={() => setShowComments(!showComments)} className="flex items-center gap-2 text-gray-500 hover:text-blue-600"><MessageSquare className="h-5 w-5" /><span>{post.comments.length}</span></button><button className="flex items-center gap-2 text-gray-500 hover:text-green-600"><Share2 className="h-5 w-5" /><span>{post.shares}</span></button></div>
        {showComments && (<div className="mt-4 pt-4 border-t border-gray-100"><div className="space-y-3 mb-4">{post.comments.map(comment => { const cAuthor = users[comment.userId]; return (<div key={comment.id} className="bg-gray-50 p-3 rounded-lg text-sm"><span className="font-bold text-gray-900 mr-2">{cAuthor?.name || 'Utente'}</span><span className="text-gray-700">{comment.content}</span></div>); })}</div><form onSubmit={submitComment} className="flex gap-2"><input type="text" placeholder="Scrivi un commento..." className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-blue-500" value={commentText} onChange={(e) => setCommentText(e.target.value)} /><button type="submit" disabled={!commentText.trim()} className="text-blue-600 disabled:opacity-50 font-medium">Posta</button></form></div>)}
      </div>
    </div>
  );
};

const PagesView = ({ pages, currentUser, onCreatePage }: { pages: Page[], currentUser: User, onCreatePage: (name: string, description: string, image: string, type: 'PAGE' | 'GROUP') => void }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [img, setImg] = useState('');
  const [type, setType] = useState<'PAGE' | 'GROUP'>('PAGE');
  
  const handleCreate = () => { if (name && desc) { onCreatePage(name, desc, img || 'https://via.placeholder.com/150', type); setShowCreate(false); setName(''); setDesc(''); setImg(''); } };
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center"><h2 className="text-2xl font-bold text-gray-900">Gruppi & Pagine</h2><Button onClick={() => setShowCreate(!showCreate)}>{showCreate ? 'Annulla' : '+ Crea Nuovo'}</Button></div>
      {showCreate && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-medium mb-4">Crea una Pagina o un Gruppo</h3>
          <div className="space-y-4">
            <div className="flex gap-4">
               <button onClick={() => setType('PAGE')} className={`flex-1 p-3 rounded-lg border text-center ${type === 'PAGE' ? 'border-blue-500 bg-blue-50 text-blue-700 font-bold' : 'border-gray-200'}`}>Pagina Pubblica</button>
               <button onClick={() => setType('GROUP')} className={`flex-1 p-3 rounded-lg border text-center ${type === 'GROUP' ? 'border-blue-500 bg-blue-50 text-blue-700 font-bold' : 'border-gray-200'}`}>Gruppo Community</button>
            </div>
            <input className="w-full border p-2 rounded-lg" placeholder={`Nome del ${type === 'PAGE' ? 'la Pagina' : 'Gruppo'}`} value={name} onChange={e => setName(e.target.value)} />
            <textarea className="w-full border p-2 rounded-lg" placeholder="Descrizione..." value={desc} onChange={e => setDesc(e.target.value)} />
            <input className="w-full border p-2 rounded-lg" placeholder="URL Immagine Copertina (opzionale)" value={img} onChange={e => setImg(e.target.value)} />
            <Button onClick={handleCreate} disabled={!name || !desc}>Crea {type === 'PAGE' ? 'Pagina' : 'Gruppo'}</Button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{pages.map(page => (<div key={page.id} className="bg-white p-4 rounded-xl shadow border border-gray-100 flex gap-4"><img src={page.imageUrl} alt={page.name} className="w-16 h-16 rounded-lg object-cover bg-gray-200" /><div><div className="flex items-center gap-2"><h3 className="font-bold text-lg">{page.name}</h3><span className="text-xs px-2 py-0.5 bg-gray-100 rounded text-gray-500">{page.type === 'PAGE' ? 'Pagina' : 'Gruppo'}</span></div><p className="text-sm text-gray-500 mb-2">{page.description}</p><div className="text-xs text-gray-400">{page.followers.length} Membri</div></div></div>))}{pages.length === 0 && (<p className="text-gray-500 col-span-2 text-center py-10">Nessuna pagina o gruppo creato. Sii il primo!</p>)}</div>
    </div>
  );
};

const MessagesView = ({ currentUser, users, messages, onSendMessage }: { currentUser: User, users: Record<string, User>, messages: Message[], onSendMessage: (receiverId: string, content: string) => void }) => {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const availableUsers = Object.values(users).filter(u => u.id !== currentUser.id && !currentUser.blockedUserIds.includes(u.id));
  const conversation = useMemo(() => { if (!selectedUserId) return []; return messages.filter(m => (m.senderId === currentUser.id && m.receiverId === selectedUserId) || (m.senderId === selectedUserId && m.receiverId === currentUser.id)).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()); }, [messages, selectedUserId, currentUser.id]);
  const handleSend = () => { if (selectedUserId && messageInput.trim()) { onSendMessage(selectedUserId, messageInput); setMessageInput(''); } };
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[600px] flex">
      <div className="w-1/3 border-r border-gray-200 bg-gray-50"><div className="p-4 border-b border-gray-200"><h3 className="font-bold text-gray-700">Chat</h3></div><div className="overflow-y-auto h-[550px]">{availableUsers.map(user => (<div key={user.id} onClick={() => setSelectedUserId(user.id)} className={`p-3 flex items-center gap-3 cursor-pointer hover:bg-white transition-colors ${selectedUserId === user.id ? 'bg-white border-l-4 border-blue-500' : ''}`}><img src={user.avatarUrl} className="w-10 h-10 rounded-full object-cover" alt={user.name} /><div><p className="text-sm font-semibold text-gray-900">{user.name}</p><p className="text-xs text-gray-500 truncate">Clicca per chattare</p></div></div>))}</div></div>
      <div className="w-2/3 flex flex-col">{selectedUserId ? (<><div className="p-4 border-b border-gray-200 flex items-center gap-3 bg-white"><img src={users[selectedUserId].avatarUrl} className="w-8 h-8 rounded-full" alt="" /><span className="font-bold text-gray-800">{users[selectedUserId].name}</span></div><div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-3">{conversation.length === 0 && <p className="text-center text-gray-400 text-sm mt-10">Inizia la conversazione!</p>}{conversation.map(msg => { const isMe = msg.senderId === currentUser.id; return (<div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[70%] p-3 rounded-xl text-sm ${isMe ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'}`}>{msg.content}</div></div>); })}</div><div className="p-4 bg-white border-t border-gray-200"><div className="flex gap-2"><input type="text" className="flex-1 border border-gray-300 rounded-full px-4 focus:outline-none focus:border-blue-500" placeholder="Scrivi un messaggio..." value={messageInput} onChange={e => setMessageInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} /><button onClick={handleSend} className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700"><Send className="w-5 h-5" /></button></div></div></>) : (<div className="flex-1 flex items-center justify-center text-gray-400">Seleziona un utente per iniziare a chattare</div>)}</div>
    </div>
  );
};

const ProfileView = ({ user, onUpdateProfile }: { user: User, onUpdateProfile: (u: User) => void }) => {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl);
  const [videoUrl, setVideoUrl] = useState(user.videoBioUrl || '');
  const handleSave = () => { onUpdateProfile({ ...user, name, bio, avatarUrl, videoBioUrl: videoUrl }); alert("Profilo aggiornato!"); };
  return (
    <div className="bg-white rounded-xl shadow p-6 max-w-2xl mx-auto"><h2 className="text-2xl font-bold mb-6">Modifica Profilo</h2><div className="space-y-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">Nome</label><input className="w-full border border-gray-300 rounded-lg p-2" value={name} onChange={e => setName(e.target.value)} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Avatar URL</label><div className="flex gap-4 items-center"><img src={avatarUrl} alt="Avatar Preview" className="w-16 h-16 rounded-full object-cover border" /><input className="flex-1 border border-gray-300 rounded-lg p-2" value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)} /></div></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Biografia</label><textarea className="w-full border border-gray-300 rounded-lg p-2 h-24 resize-none" value={bio} onChange={e => setBio(e.target.value)} /></div><div><label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2"><Video className="w-4 h-4" /> URL Video Presentazione (mp4/webm)</label><input className="w-full border border-gray-300 rounded-lg p-2" placeholder="https://example.com/my-video.mp4" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} />{videoUrl && (<div className="mt-2 rounded-lg overflow-hidden bg-black max-w-sm"><video src={videoUrl} controls className="w-full h-auto" /></div>)}</div><div className="pt-4"><Button onClick={handleSave}>Salva Modifiche</Button></div></div></div>
  );
};

// --- NEW VIEWS ---

const WeatherView = () => {
  return (
    <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl shadow-lg p-8 text-white max-w-md mx-auto">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-3xl font-bold">Roma</h2>
          <p className="text-blue-100">Italia</p>
        </div>
        <CloudSun className="h-16 w-16" />
      </div>
      <div className="text-6xl font-bold mb-4">24°</div>
      <div className="grid grid-cols-3 gap-4 border-t border-blue-400 pt-4 text-center">
        <div>
          <div className="text-blue-100 text-xs">Umidità</div>
          <div className="font-bold">65%</div>
        </div>
        <div>
          <div className="text-blue-100 text-xs">Vento</div>
          <div className="font-bold">12 km/h</div>
        </div>
        <div>
          <div className="text-blue-100 text-xs">UV</div>
          <div className="font-bold">4.0</div>
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-blue-100 italic">Meteo simulato per dimostrazione</p>
    </div>
  );
};

const CalendarView = () => {
  const days = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
  const dates = Array.from({ length: 30 }, (_, i) => i + 1);
  return (
    <div className="bg-white rounded-xl shadow p-6 max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Ottobre 2023</h2>
        <CalendarIcon className="h-6 w-6 text-blue-600" />
      </div>
      <div className="grid grid-cols-7 gap-2 mb-2">
        {days.map(d => <div key={d} className="text-center text-xs font-bold text-gray-500 uppercase">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {dates.map(d => (
          <div key={d} className={`h-10 rounded-lg flex items-center justify-center text-sm ${d === 15 ? 'bg-blue-600 text-white font-bold' : 'hover:bg-gray-50 text-gray-700'}`}>
            {d}
          </div>
        ))}
      </div>
      <div className="mt-6 border-t pt-4">
        <h3 className="font-bold text-gray-800 mb-2">Eventi in arrivo</h3>
        <div className="space-y-2 text-sm">
           <div className="flex gap-3 items-center p-2 rounded hover:bg-gray-50">
             <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold">15</div>
             <div>
               <p className="font-semibold">Lancio SocialConnect</p>
               <p className="text-gray-500 text-xs">10:00 - Online</p>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const BlogView = ({ blogs, onAddBlog }: { blogs: BlogPost[], onAddBlog: (title: string, content: string, img: string) => void }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [img, setImg] = useState('');

  const handleSubmit = () => {
    if (title && content) {
      onAddBlog(title, content, img);
      setShowCreate(false);
      setTitle(''); setContent(''); setImg('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Blog Personale</h2>
          <p className="text-gray-500">Condividi le tue storie più lunghe</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)}>{showCreate ? 'Annulla' : 'Scrivi Articolo'}</Button>
      </div>

      {showCreate && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 mb-8">
           <h3 className="text-lg font-bold mb-4">Nuovo Articolo</h3>
           <div className="space-y-4">
             <input className="w-full border p-2 rounded-lg text-lg font-bold" placeholder="Titolo dell'articolo" value={title} onChange={e => setTitle(e.target.value)} />
             <input className="w-full border p-2 rounded-lg" placeholder="URL Immagine Copertina" value={img} onChange={e => setImg(e.target.value)} />
             <textarea className="w-full border p-2 rounded-lg h-40" placeholder="Scrivi il tuo contenuto..." value={content} onChange={e => setContent(e.target.value)} />
             <Button onClick={handleSubmit} disabled={!title || !content}>Pubblica</Button>
           </div>
        </div>
      )}

      <div className="grid gap-8">
        {blogs.map(blog => (
          <div key={blog.id} className="bg-white rounded-xl shadow overflow-hidden border border-gray-100">
             {blog.imageUrl && <img src={blog.imageUrl} className="w-full h-48 object-cover" alt={blog.title} />}
             <div className="p-6">
                <div className="flex gap-2 mb-3">
                  {blog.tags.map(t => <span key={t} className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{t}</span>)}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{blog.title}</h3>
                <p className="text-gray-600 leading-relaxed mb-4">{blog.content}</p>
                <div className="flex justify-between items-center text-sm text-gray-400 border-t pt-4">
                  <span>Pubblicato il {new Date(blog.timestamp).toLocaleDateString()}</span>
                  <button className="text-blue-600 font-medium hover:underline">Leggi tutto</button>
                </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SupportView = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const faqs = [
    { q: "Come posso cambiare la mia password?", a: "Attualmente utilizziamo un sistema di login semplificato senza password. Per modificare il tuo profilo, vai nella sezione Profilo." },
    { q: "Come posso bloccare un utente?", a: "Puoi bloccare un utente cliccando sui tre puntini (...) in alto a destra nel suo post e selezionando 'Blocca utente'." },
    { q: "La piattaforma è gratuita?", a: "Sì, SocialConnect AI offre un piano gratuito. Puoi fare l'upgrade per limiti maggiori." },
    { q: "Quanti post posso pubblicare?", a: "Dipende dal tuo piano. Free: 20 post/giorno, Pro: 50 post/giorno, Elite: 100 post/giorno." }
  ];
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="bg-blue-600 rounded-2xl p-8 text-white text-center shadow-lg"><HelpCircle className="w-16 h-16 mx-auto mb-4 opacity-80" /><h2 className="text-3xl font-bold mb-2">Come possiamo aiutarti?</h2><p className="text-blue-100">Cerca tra le domande frequenti o contattaci direttamente.</p></div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"><div className="p-6 border-b border-gray-100"><h3 className="text-lg font-bold text-gray-900">Domande Frequenti (FAQ)</h3></div><div className="divide-y divide-gray-100">{faqs.map((faq, index) => (<div key={index} className="group"><button className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 focus:outline-none" onClick={() => setOpenFaq(openFaq === index ? null : index)}><span className="font-medium text-gray-700">{faq.q}</span>{openFaq === index ? <ChevronDown className="h-5 w-5 text-gray-400" /> : <ChevronRight className="h-5 w-5 text-gray-400" />}</button>{openFaq === index && (<div className="px-6 pb-4 text-gray-600 text-sm leading-relaxed bg-gray-50 animate-in fade-in slide-in-from-top-2 duration-200">{faq.a}</div>)}</div>))}</div></div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"><h3 className="text-lg font-bold text-gray-900 mb-4">Contattaci</h3><div className="space-y-4"><div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-gray-700 mb-1">Nome</label><input type="text" className="w-full border border-gray-300 rounded-lg p-2" placeholder="Il tuo nome" /></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label><input type="email" className="w-full border border-gray-300 rounded-lg p-2" placeholder="tua@email.com" /></div></div><div><label className="block text-sm font-medium text-gray-700 mb-1">Messaggio</label><textarea className="w-full border border-gray-300 rounded-lg p-2 h-32 resize-none" placeholder="Descrivi il tuo problema..." /></div><div className="flex justify-end"><Button onClick={() => alert("Messaggio inviato al supporto!")}>Invia richiesta</Button></div></div></div>
    </div>
  );
};

const QuizView = () => {
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const startQuiz = (quiz: Quiz) => { setActiveQuiz(quiz); setCurrentQIndex(0); setScore(0); setShowResults(false); setSelectedOption(null); };
  const handleAnswer = (optionIndex: number) => { setSelectedOption(optionIndex); setTimeout(() => { if (activeQuiz && optionIndex === activeQuiz.questions[currentQIndex].correctAnswerIndex) { setScore(prev => prev + 1); } if (activeQuiz && currentQIndex < activeQuiz.questions.length - 1) { setCurrentQIndex(prev => prev + 1); setSelectedOption(null); } else { setShowResults(true); } }, 800); };
  const resetQuiz = () => { setActiveQuiz(null); setCurrentQIndex(0); setScore(0); setShowResults(false); setSelectedOption(null); };

  if (!activeQuiz) { return (<div className="space-y-6"><div className="flex items-center gap-3 mb-6"><BrainCircuit className="h-8 w-8 text-purple-600" /><h2 className="text-2xl font-bold text-gray-900">Quiz & Trivia</h2></div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{MOCK_QUIZZES.map(quiz => (<div key={quiz.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow flex flex-col"><div className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded-full w-fit mb-3 uppercase tracking-wide">{quiz.category}</div><h3 className="text-xl font-bold text-gray-900 mb-2">{quiz.title}</h3><p className="text-gray-600 text-sm mb-6 flex-1">{quiz.description}</p><div className="flex items-center justify-between text-sm text-gray-500 mb-4"><span>{quiz.questions.length} Domande</span></div><Button onClick={() => startQuiz(quiz)} className="w-full justify-center">Inizia Quiz</Button></div>))}</div></div>); }
  if (showResults) { const percentage = Math.round((score / activeQuiz.questions.length) * 100); return (<div className="max-w-xl mx-auto bg-white rounded-2xl shadow-xl p-8 text-center mt-10"><div className="mb-6 flex justify-center">{percentage >= 70 ? (<div className="bg-green-100 p-4 rounded-full"><Trophy className="h-16 w-16 text-green-600" /></div>) : (<div className="bg-yellow-100 p-4 rounded-full"><AlertCircle className="h-16 w-16 text-yellow-600" /></div>)}</div><h2 className="text-3xl font-bold text-gray-900 mb-2">{percentage >= 70 ? 'Ottimo lavoro!' : 'Buon tentativo!'}</h2><p className="text-gray-500 mb-8">Hai completato il quiz <span className="font-semibold">{activeQuiz.title}</span></p><div className="text-5xl font-black text-gray-900 mb-2">{score} <span className="text-2xl text-gray-400 font-medium">/ {activeQuiz.questions.length}</span></div><div className="text-gray-500 mb-8">Risposte corrette</div><div className="flex gap-4 justify-center"><Button variant="secondary" onClick={resetQuiz}>Torna alla lista</Button><Button onClick={() => startQuiz(activeQuiz)}>Riprova</Button></div></div>); }
  const question = activeQuiz.questions[currentQIndex]; return (<div className="max-w-2xl mx-auto"><div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"><div className="h-2 bg-gray-100 w-full"><div className="h-full bg-purple-600 transition-all duration-300" style={{ width: `${((currentQIndex + 1) / activeQuiz.questions.length) * 100}%` }} /></div><div className="p-8"><div className="flex justify-between items-center mb-6 text-sm font-medium text-gray-400"><span>Domanda {currentQIndex + 1} di {activeQuiz.questions.length}</span><span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full">{activeQuiz.category}</span></div><h3 className="text-2xl font-bold text-gray-900 mb-8 leading-relaxed">{question.question}</h3><div className="space-y-3">{question.options.map((option, idx) => { const isSelected = selectedOption === idx; return (<button key={idx} onClick={() => handleAnswer(idx)} disabled={selectedOption !== null} className={`w-full p-4 text-left rounded-xl border-2 transition-all flex items-center justify-between group ${isSelected ? 'border-purple-600 bg-purple-50 text-purple-700' : 'border-gray-100 hover:border-purple-200 hover:bg-gray-50'}`}><span className="font-medium">{option}</span>{isSelected && <CheckCircle className="h-5 w-5 text-purple-600" />}</button>); })}</div></div><div className="p-4 bg-gray-50 border-t border-gray-100 text-center"><button onClick={resetQuiz} className="text-sm text-gray-400 hover:text-gray-600">Abbandona quiz</button></div></div></div>);
};

const PlansView = ({ currentUser, onUpgrade }: { currentUser: User, onUpgrade: (plan: UserPlan) => void }) => {
  const plans: { id: UserPlan; name: string; price: string; limit: number; features: string[]; icon: React.ReactNode; color: string }[] = [{ id: 'FREE', name: 'Base', price: 'Gratis', limit: 20, features: ['20 Post al giorno', 'Accesso base alla community', 'Profilo standard'], icon: <Users className="h-6 w-6" />, color: 'bg-gray-100' }, { id: 'PRO', name: 'Pro', price: '€4.99/mese', limit: 50, features: ['50 Post al giorno', 'Badge Pro sul profilo', 'Priorità supporto', 'Analisi base'], icon: <Zap className="h-6 w-6 text-yellow-600" />, color: 'bg-yellow-50 border-yellow-200' }, { id: 'ELITE', name: 'Elite', price: '€9.99/mese', limit: 100, features: ['100 Post al giorno', 'Badge Elite esclusivo', 'Supporto 24/7', 'Funzionalità AI avanzate'], icon: <Crown className="h-6 w-6 text-purple-600" />, color: 'bg-purple-50 border-purple-200' }];
  return (<div className="max-w-5xl mx-auto"><div className="text-center mb-10"><h2 className="text-3xl font-bold text-gray-900 mb-2">Scegli il tuo piano</h2><p className="text-gray-500">Sblocca tutto il potenziale di SocialConnect con limiti maggiori.</p></div><div className="grid grid-cols-1 md:grid-cols-3 gap-8">{plans.map(plan => { const isCurrent = currentUser.plan === plan.id; return (<div key={plan.id} className={`bg-white rounded-2xl shadow-lg border p-8 flex flex-col relative ${plan.color} ${isCurrent ? 'ring-2 ring-blue-500' : ''}`}>{isCurrent && (<div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase">Piano Attuale</div>)}<div className="flex items-center gap-3 mb-4"><div className="p-3 bg-white rounded-xl shadow-sm">{plan.icon}</div><div><h3 className="text-xl font-bold text-gray-900">{plan.name}</h3><p className="text-sm text-gray-500">{plan.limit} post al giorno</p></div></div><div className="text-3xl font-bold text-gray-900 mb-6">{plan.price}</div><ul className="space-y-3 mb-8 flex-1">{plan.features.map((feature, idx) => (<li key={idx} className="flex items-center gap-2 text-sm text-gray-700"><CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />{feature}</li>))}</ul><Button variant={isCurrent ? 'secondary' : 'primary'} className="w-full justify-center" disabled={isCurrent} onClick={() => onUpgrade(plan.id)}>{isCurrent ? 'Attivo' : 'Scegli Piano'}</Button></div>); })}</div></div>);
};


// --- Auth Screen ---
const AuthScreen = ({ onLogin }: { onLogin: (name: string) => void }) => {
  const [name, setName] = useState('');
  
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
        <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <Share2 className="h-8 w-8 text-blue-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Benvenuto su SocialConnect</h1>
        <div className="space-y-4">
            <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-2 mt-4"
                placeholder="Inserisci il tuo nome per entrare"
            />
            <Button 
                onClick={() => onLogin(name)} 
                disabled={!name.trim()}
                className="w-full justify-center py-3"
            >
                Entra
            </Button>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<Record<string, User>>(MOCK_USERS);
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [pages, setPages] = useState<Page[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [view, setView] = useState<PageView>(PageView.LOGIN);
  const [language, setLanguage] = useState('it');
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(MOCK_BLOG_POSTS);

  // Initialize simulated session and check for daily reset
  useEffect(() => {
    const storedUserStr = localStorage.getItem('sc_user');
    if (storedUserStr) {
        let storedUser: User = JSON.parse(storedUserStr);
        
        // Check Daily Reset Logic
        const today = new Date().toDateString();
        if (storedUser.lastPostDate !== today) {
          storedUser = { ...storedUser, dailyPostCount: 0, lastPostDate: today };
          localStorage.setItem('sc_user', JSON.stringify(storedUser));
        }

        setCurrentUser(storedUser);
        setView(PageView.FEED);
    }
  }, []);

  const handleLogin = (name: string) => {
      const today = new Date().toDateString();
      const user: User = {
          id: 'currentUser', 
          name: name,
          handle: `@${name.toLowerCase().replace(/\s/g, '')}`,
          avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
          bio: 'Nuovo utente SocialConnect',
          blockedUserIds: [],
          plan: 'FREE',
          dailyPostCount: 0,
          lastPostDate: today
      };
      
      setCurrentUser(user);
      setUsers(prev => ({ ...prev, [user.id]: user }));
      localStorage.setItem('sc_user', JSON.stringify(user));
      setView(PageView.FEED);
  };

  const handleLogout = () => {
      setCurrentUser(null);
      localStorage.removeItem('sc_user');
      setView(PageView.LOGIN);
  };

  const handleCreatePost = (content: string, imageUrl?: string, videoUrl?: string, mood?: Mood, pageId?: string) => {
    if (!currentUser) return;

    // Check Daily Limit
    const today = new Date().toDateString();
    let updatedUser = { ...currentUser };

    // Reset if new day (just in case useEffect didn't catch it yet in session)
    if (updatedUser.lastPostDate !== today) {
      updatedUser.dailyPostCount = 0;
      updatedUser.lastPostDate = today;
    }

    const limit = PLAN_LIMITS[updatedUser.plan];
    if (updatedUser.dailyPostCount >= limit) {
      alert(`Hai raggiunto il limite giornaliero di ${limit} post per il piano ${updatedUser.plan}. Fai l'upgrade per pubblicare di più!`);
      setView(PageView.PLANS);
      return;
    }
    
    // Create Post
    const newPost: Post = {
      id: `post_${Date.now()}`,
      userId: currentUser.id,
      pageId,
      content,
      imageUrl,
      videoUrl,
      mood,
      likes: [],
      comments: [],
      timestamp: new Date().toISOString(),
      shares: 0
    };

    setPosts([newPost, ...posts]);

    // Update User Count
    updatedUser.dailyPostCount += 1;
    setCurrentUser(updatedUser);
    localStorage.setItem('sc_user', JSON.stringify(updatedUser));
  };

  const handleLike = (postId: string) => {
    if (!currentUser) return;
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, likes: post.likes.includes(currentUser.id) ? post.likes.filter(id => id !== currentUser.id) : [...post.likes, currentUser.id] } 
        : post
    ));
  };

  const handleComment = (postId: string, content: string) => {
    if (!currentUser) return;
    const newComment: Comment = {
      id: `comment_${Date.now()}`,
      userId: currentUser.id,
      content,
      timestamp: new Date().toISOString()
    };
    setPosts(posts.map(post => post.id === postId ? { ...post, comments: [...post.comments, newComment] } : post));
  };

  const handleCreatePage = (name: string, description: string, imageUrl: string, type: 'PAGE' | 'GROUP') => {
    if (!currentUser) return;
    const newPage: Page = {
      id: `page_${Date.now()}`,
      ownerId: currentUser.id,
      name,
      description,
      imageUrl,
      followers: [currentUser.id],
      type
    };
    setPages([...pages, newPage]);
  };

  const handleCreateBlog = (title: string, content: string, imageUrl: string) => {
    if (!currentUser) return;
    const newBlog: BlogPost = {
      id: `blog_${Date.now()}`,
      userId: currentUser.id,
      title,
      content,
      imageUrl: imageUrl || undefined,
      timestamp: new Date().toISOString(),
      tags: ['Nuovo']
    };
    setBlogPosts([newBlog, ...blogPosts]);
  }

  const handleSendMessage = (receiverId: string, content: string) => {
    if (!currentUser) return;
    const msg: Message = {
      id: `msg_${Date.now()}`,
      senderId: currentUser.id,
      receiverId,
      content,
      timestamp: new Date().toISOString()
    };
    setMessages([...messages, msg]);
  };

  const handleBlockUser = (userIdToBlock: string) => {
    if (!currentUser) return;
    if (confirm("Sei sicuro di voler bloccare questo utente? Non vedrai più i suoi post.")) {
      const updatedUser = { ...currentUser, blockedUserIds: [...currentUser.blockedUserIds, userIdToBlock] };
      setCurrentUser(updatedUser);
      setUsers({ ...users, [updatedUser.id]: updatedUser });
      localStorage.setItem('sc_user', JSON.stringify(updatedUser));
    }
  };

  const handleUpdateProfile = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    setUsers({ ...users, [updatedUser.id]: updatedUser });
    localStorage.setItem('sc_user', JSON.stringify(updatedUser));
  };

  const handleUpgradePlan = (newPlan: UserPlan) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, plan: newPlan };
    setCurrentUser(updatedUser);
    localStorage.setItem('sc_user', JSON.stringify(updatedUser));
    alert(`Piano aggiornato con successo a ${newPlan}!`);
    setView(PageView.FEED);
  };

  if (view === PageView.LOGIN) return <AuthScreen onLogin={handleLogin} />;

  return (
    <div className="min-h-screen bg-[#f3f4f6]">
      <Header currentUser={currentUser} onLogout={handleLogout} setView={setView} currentView={view} language={language} setLanguage={setLanguage} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Navigation Sidebar (Desktop) */}
          <div className="hidden md:block md:col-span-3">
             <div className="sticky top-24 space-y-2">
                <nav className="space-y-1">
                    <button onClick={() => setView(PageView.FEED)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${view === PageView.FEED ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-white'}`}>
                        <Home className="h-6 w-6" /> Home
                    </button>
                    <button onClick={() => setView(PageView.PAGES)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${view === PageView.PAGES ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-white'}`}>
                        <Users className="h-6 w-6" /> Gruppi & Pagine
                    </button>
                    <button onClick={() => setView(PageView.BLOG)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${view === PageView.BLOG ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-white'}`}>
                        <BookOpen className="h-6 w-6" /> Blog
                    </button>
                    <button onClick={() => setView(PageView.WEATHER)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${view === PageView.WEATHER ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-white'}`}>
                        <CloudSun className="h-6 w-6" /> Meteo
                    </button>
                    <button onClick={() => setView(PageView.CALENDAR)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${view === PageView.CALENDAR ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-white'}`}>
                        <CalendarIcon className="h-6 w-6" /> Calendario
                    </button>
                    <button onClick={() => setView(PageView.MESSAGES)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${view === PageView.MESSAGES ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-white'}`}>
                        <MessageSquare className="h-6 w-6" /> Messaggi
                    </button>
                    <button onClick={() => setView(PageView.QUIZ)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${view === PageView.QUIZ ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-white'}`}>
                        <BrainCircuit className="h-6 w-6" /> Quiz
                    </button>
                    <button onClick={() => setView(PageView.SUPPORT)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${view === PageView.SUPPORT ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-white'}`}>
                        <HelpCircle className="h-6 w-6" /> Supporto
                    </button>
                    <button onClick={() => setView(PageView.PROFILE)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${view === PageView.PROFILE ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-white'}`}>
                        <Settings className="h-6 w-6" /> Profilo
                    </button>
                </nav>

                {/* Plan Stats Widget */}
                {currentUser && (
                  <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                       <BarChart className="h-3 w-3" /> Statistiche Piano
                    </h4>
                    <div className="flex justify-between items-center mb-1">
                       <span className="text-sm font-medium text-gray-700">{currentUser.plan}</span>
                       <span className="text-xs text-gray-500">{currentUser.dailyPostCount} / {PLAN_LIMITS[currentUser.plan]}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
                       <div 
                         className={`h-2 rounded-full ${currentUser.dailyPostCount >= PLAN_LIMITS[currentUser.plan] ? 'bg-red-500' : 'bg-green-500'}`} 
                         style={{ width: `${Math.min((currentUser.dailyPostCount / PLAN_LIMITS[currentUser.plan]) * 100, 100)}%` }}
                       ></div>
                    </div>
                    {currentUser.plan !== 'ELITE' && (
                       <button 
                         onClick={() => setView(PageView.PLANS)}
                         className="w-full text-center text-xs text-blue-600 hover:text-blue-800 font-medium"
                       >
                         Fai l'upgrade per più post
                       </button>
                    )}
                  </div>
                )}
             </div>
          </div>

          {/* Main Content Area */}
          <div className="md:col-span-9 lg:col-span-6">
            {view === PageView.FEED && currentUser && (
              <>
                <CreatePostCard currentUser={currentUser} onPost={handleCreatePost} />
                <div className="space-y-1">
                  {posts.length > 0 ? posts.map(post => (
                    <PostItem 
                      key={post.id} 
                      post={post} 
                      users={users} 
                      pages={pages}
                      currentUser={currentUser}
                      onLike={handleLike}
                      onComment={handleComment}
                      onBlockUser={handleBlockUser}
                    />
                  )) : (
                    <div className="text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
                      <p className="text-gray-500">Nessun post disponibile. Scrivi il primo post!</p>
                    </div>
                  )}
                </div>
              </>
            )}

            {view === PageView.PAGES && currentUser && (
              <PagesView pages={pages} currentUser={currentUser} onCreatePage={handleCreatePage} />
            )}

            {view === PageView.BLOG && currentUser && (
              <BlogView blogs={blogPosts} onAddBlog={handleCreateBlog} />
            )}

            {view === PageView.WEATHER && (
              <WeatherView />
            )}

            {view === PageView.CALENDAR && (
              <CalendarView />
            )}

            {view === PageView.MESSAGES && currentUser && (
              <MessagesView currentUser={currentUser} users={users} messages={messages} onSendMessage={handleSendMessage} />
            )}

            {view === PageView.PROFILE && currentUser && (
              <ProfileView user={currentUser} onUpdateProfile={handleUpdateProfile} />
            )}

            {view === PageView.SUPPORT && (
              <SupportView />
            )}

            {view === PageView.QUIZ && (
              <QuizView />
            )}

            {view === PageView.PLANS && currentUser && (
              <PlansView currentUser={currentUser} onUpgrade={handleUpgradePlan} />
            )}
          </div>

          {/* Right Column */}
          <div className="hidden lg:block lg:col-span-3">
             <div className="sticky top-24">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                    <h3 className="font-bold text-gray-900 mb-4">Utenti Suggeriti</h3>
                    <div className="space-y-4">
                        {Object.values(users)
                          .filter(u => u.id !== currentUser?.id && !currentUser?.blockedUserIds.includes(u.id))
                          .slice(0, 3)
                          .map(user => (
                            <div key={user.id} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <img src={user.avatarUrl} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
                                    <div className="overflow-hidden">
                                        <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                {/* Quiz Teaser */}
                {view !== PageView.QUIZ && view !== PageView.PLANS && (
                  <div className="mt-4 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl shadow-md p-4 text-white cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setView(PageView.QUIZ)}>
                    <div className="flex items-center gap-2 mb-2">
                      <BrainCircuit className="h-5 w-5" />
                      <span className="font-bold">Mettiti alla prova!</span>
                    </div>
                    <p className="text-sm text-purple-100 mb-3">Sfida te stesso con i nostri nuovi quiz tematici.</p>
                    <button className="bg-white text-purple-600 text-xs font-bold px-3 py-1.5 rounded-full w-full">Vai ai Quiz</button>
                  </div>
                )}
             </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;