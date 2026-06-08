import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  LogIn, 
  LogOut, 
  FileVideo, 
  Send, 
  HelpCircle, 
  BookOpen, 
  RefreshCw,
  Clock,
  ExternalLink,
  ChevronRight,
  Info,
  Heart,
  Trash2,
  Copy,
  Check,
  X,
  Search
} from "lucide-react";
import { 
  db, 
  auth, 
  signInWithGoogle, 
  logout, 
  handleFirestoreError, 
  OperationType 
} from "./lib/firebase";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc,
  updateDoc,
  getDocs, 
  query, 
  where, 
  deleteDoc, 
  Timestamp,
  serverTimestamp
} from "firebase/firestore";
import { SpeakingModel, GeneratedScript, HistoryItem, UserProfile, FavoriteScript } from "./types";
import SpeakingBento from "./components/SpeakingBento";
import ScriptPreview from "./components/ScriptPreview";
import HistoryLog from "./components/HistoryLog";
import FavoritesModal from "./components/FavoritesModal";

const initialSpeaking: SpeakingModel = {
  setting: { description: "", atmosphere: "" },
  participants: { presenter: "", audience: "" },
  ends: { goal: "", outcome: "" },
  actSequence: { structure: "", keyPoints: "" },
  key: { tone: "", accent: "" },
  instrumentalities: { format: "Khung dọc 9:16", channel: "TikTok & Reels" },
  norms: { interaction: "Kích thích xem hết 3s đầu", culture: "Thân thiện, gần gũi" },
  genre: { style: "" }
};

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);
  
  // Basic Inputs
  const [productName, setProductName] = useState<string>("");
  const [targetAudience, setTargetAudience] = useState<string>("");
  const [videoGoal, setVideoGoal] = useState<string>("");
  
  // Hymes SPEAKING Model State
  const [speakingModel, setSpeakingModel] = useState<SpeakingModel>(initialSpeaking);

  // Generation Outcomes
  const [generating, setGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [generatedPrompt, setGeneratedPrompt] = useState<string>("");
  const [scripts, setScripts] = useState<GeneratedScript[]>([]);
  const [selectedScriptIndex, setSelectedScriptIndex] = useState<number>(-1);
  
  // History & Storage
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  // Favorites state
  const [favoriteScripts, setFavoriteScripts] = useState<FavoriteScript[]>([]);
  const [showFavoritesModal, setShowFavoritesModal] = useState<boolean>(false);

  // Boostrap local storage favorites on initial build mount
  useEffect(() => {
    const local = localStorage.getItem("speaking_favorites");
    if (local) {
      try {
        setFavoriteScripts(JSON.parse(local));
      } catch (err) {
        console.error("Error parsing local favorites:", err);
      }
    }
  }, []);

  // Authenticate user & sync storage
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      setLoadingAuth(true);
      if (currentUser) {
        setUser({
          uid: currentUser.uid,
          displayName: currentUser.displayName,
          email: currentUser.email,
          photoURL: currentUser.photoURL,
          createdAt: new Date().toISOString()
        });
        
        // Also save user profile to db if not exists
        const userRef = doc(db, "users", currentUser.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: currentUser.displayName,
              email: currentUser.email,
              photoURL: currentUser.photoURL,
              createdAt: serverTimestamp()
            });
          } else {
            const data = userSnap.data();
            if (data?.displayName !== currentUser.displayName || data?.photoURL !== currentUser.photoURL) {
              await updateDoc(userRef, {
                displayName: currentUser.displayName,
                photoURL: currentUser.photoURL
              });
            }
          }
        } catch (e) {
          console.warn("Save user profile bypassed:", e);
        }

        fetchHistories(currentUser.uid);
        fetchFavorites(currentUser.uid);
      } else {
        setUser(null);
        setHistoryList([]);
        setActiveHistoryId(null);
        
        // Fallback or maintain local storage favorites in guest mode
        const local = localStorage.getItem("speaking_favorites");
        if (local) {
          try {
            setFavoriteScripts(JSON.parse(local));
          } catch (_) {}
        } else {
          setFavoriteScripts([]);
        }
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  // Read favorite scripts curated by current logged-in user
  const fetchFavorites = async (uid: string) => {
    const collPath = "favorites";
    try {
      const q = query(
        collection(db, collPath),
        where("userId", "==", uid)
      );
      const snap = await getDocs(q);
      const list: FavoriteScript[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          productName: data.productName,
          videoGoal: data.videoGoal,
          targetAudience: data.targetAudience || "",
          script: data.script as GeneratedScript,
          savedAt: data.savedAt || new Date().toISOString()
        });
      });
      // Sort client-side descending order
      list.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());

      // Sync guest favorites created in localStorage to database
      const localStr = localStorage.getItem("speaking_favorites");
      let merged = [...list];
      if (localStr) {
        try {
          const locals: FavoriteScript[] = JSON.parse(localStr);
          locals.forEach(localFav => {
            const exists = list.some(f => f.script.title === localFav.script.title && f.productName === localFav.productName);
            if (!exists) {
              const newId = localFav.id;
              const payload = {
                id: newId,
                userId: uid,
                productName: localFav.productName,
                videoGoal: localFav.videoGoal,
                targetAudience: localFav.targetAudience,
                script: localFav.script,
                savedAt: localFav.savedAt
              };
              setDoc(doc(db, collPath, newId), payload).catch(err => {
                console.error("Sync backup failed:", err);
              });
              merged.push(localFav);
            }
          });
        } catch (_) {}
      }

      merged.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
      setFavoriteScripts(merged);
      localStorage.setItem("speaking_favorites", JSON.stringify(merged));
    } catch (err) {
      console.warn("Fetch favorites bypassed:", err);
    }
  };

  // Check if a generated script is favorited (matched by script title and product name)
  const isScriptFavorited = (script: GeneratedScript): boolean => {
    return favoriteScripts.some(
      fav => fav.script.title === script.title && fav.productName === productName
    );
  };

  // Toggle saving of a favorite script (Save/Unsave)
  const handleSaveFavoriteScript = async (script: GeneratedScript) => {
    const existingIndex = favoriteScripts.findIndex(
      fav => fav.script.title === script.title && fav.productName === productName
    );

    let updatedFavorites = [...favoriteScripts];

    if (existingIndex >= 0) {
      // Already exists -> Unfavorite trigger
      const itemToDelete = favoriteScripts[existingIndex];
      updatedFavorites.splice(existingIndex, 1);
      setFavoriteScripts(updatedFavorites);
      localStorage.setItem("speaking_favorites", JSON.stringify(updatedFavorites));

      if (user) {
        try {
          await deleteDoc(doc(db, "favorites", itemToDelete.id));
        } catch (err) {
          console.error("Error unfavoriting from Firestore:", err);
        }
      }
    } else {
      // New favorite -> Create and save
      const newFavId = "fav_" + Date.now();
      const newFav: FavoriteScript = {
        id: newFavId,
        productName: productName.trim() || "Dự án kịch bản không tên",
        videoGoal: videoGoal.trim() || "Chưa xác định mục tiêu",
        targetAudience: targetAudience.trim() || "Chung",
        script,
        savedAt: new Date().toISOString()
      };

      updatedFavorites = [newFav, ...updatedFavorites];
      setFavoriteScripts(updatedFavorites);
      localStorage.setItem("speaking_favorites", JSON.stringify(updatedFavorites));

      if (user) {
        try {
          const collPath = "favorites";
          await setDoc(doc(db, collPath, newFavId), {
            id: newFavId,
            userId: user.uid,
            productName: newFav.productName,
            videoGoal: newFav.videoGoal,
            targetAudience: newFav.targetAudience,
            script,
            savedAt: newFav.savedAt
          });
        } catch (err) {
          console.error("Error saving favorite to Firestore:", err);
        }
      }
    }
  };

  const handleRemoveFavoriteById = async (favId: string) => {
    const updated = favoriteScripts.filter(f => f.id !== favId);
    setFavoriteScripts(updated);
    localStorage.setItem("speaking_favorites", JSON.stringify(updated));

    if (user) {
      try {
        await deleteDoc(doc(db, "favorites", favId));
      } catch (err) {
        console.error("Error deleting favorite from Firestore:", err);
      }
    }
  };

  // Read histories from Firestore database
  const fetchHistories = async (uid: string) => {
    const collPath = "histories";
    try {
      const q = query(
        collection(db, collPath),
        where("userId", "==", uid)
      );
      const snap = await getDocs(q);
      const list: HistoryItem[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          userId: data.userId,
          productName: data.productName,
          targetAudience: data.targetAudience,
          videoGoal: data.videoGoal,
          speakingModel: data.speakingModel,
          generatedPrompt: data.generatedPrompt,
          scripts: data.scripts,
          selectedScriptIndex: data.selectedScriptIndex ?? -1,
          createdAt: data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate().toISOString() 
            : data.createdAt || new Date().toISOString()
        });
      });
      // Sort client-side descending order
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setHistoryList(list);
    } catch (err) {
      console.warn("Fetch histories bypassed:", err);
    }
  };

  // Sign In Trigger
  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error("Login popup failed:", err);
    }
  };

  // Sign Out Trigger
  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Load old kịch bản outcome from histories list
  const handleSelectHistory = (item: HistoryItem) => {
    setActiveHistoryId(item.id);
    setProductName(item.productName);
    setTargetAudience(item.targetAudience || "");
    setVideoGoal(item.videoGoal);
    setSpeakingModel(item.speakingModel);
    setGeneratedPrompt(item.generatedPrompt);
    setScripts(item.scripts);
    setSelectedScriptIndex(item.selectedScriptIndex);
    setErrorMsg("");
  };

  // Delete history item
  const handleDeleteHistory = async (itemId: string) => {
    const collPath = "histories";
    try {
      await deleteDoc(doc(db, collPath, itemId));
      if (activeHistoryId === itemId) {
        setActiveHistoryId(null);
        setGeneratedPrompt("");
        setScripts([]);
        setSelectedScriptIndex(-1);
      }
      if (user) {
        fetchHistories(user.uid);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${collPath}/${itemId}`);
    }
  };

  // Select preferred script variant & save index choice to database
  const handleSelectScriptChoice = async (index: number) => {
    setSelectedScriptIndex(index);
    if (!user || !activeHistoryId) return;

    // Update locally in list first
    setHistoryList(prev => prev.map(item => {
      if (item.id === activeHistoryId) {
        return { ...item, selectedScriptIndex: index };
      }
      return item;
    }));

    // Update in Firestore database
    const collPath = "histories";
    const activeItem = historyList.find(item => item.id === activeHistoryId);
    const originalCreatedAt = activeItem
      ? Timestamp.fromDate(new Date(activeItem.createdAt))
      : Timestamp.now();

    const payload = {
      id: activeHistoryId,
      userId: user.uid,
      productName,
      targetAudience,
      videoGoal,
      speakingModel,
      generatedPrompt,
      scripts,
      selectedScriptIndex: index,
      createdAt: originalCreatedAt
    };
    try {
      await setDoc(doc(db, collPath, activeHistoryId), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${collPath}/${activeHistoryId}`);
    }
  };

  // Call proxy server API to generate scripts via Gemini 3.5-flash
  const handleGenerateScripts = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    if (!productName.trim()) {
      setErrorMsg("Vui lòng nhập tên sản phẩm hoặc dịch vụ.");
      return;
    }
    if (!videoGoal.trim()) {
      setErrorMsg("Vui lòng điền mục tiêu tối thiểu của video.");
      return;
    }

    setGenerating(true);
    setErrorMsg("");
    setScripts([]);
    setGeneratedPrompt("");

    try {
      const response = await fetch("/api/generate-scripts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          targetAudience,
          videoGoal,
          speakingModel
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Không thể khởi tạo kịch bản từ server proxy.");
      }

      const data = await response.json();
      
      setGeneratedPrompt(data.generatedPrompt);
      setScripts(data.scripts || []);
      setSelectedScriptIndex(-1); // resetting picked kịch bản selection

      // If signed-in, auto save script results directly to Firebase Firestore
      if (user) {
        const collPath = "histories";
        const newHistId = "hist_" + Date.now();
        const payload = {
          id: newHistId,
          userId: user.uid,
          productName,
          targetAudience,
          videoGoal,
          speakingModel,
          generatedPrompt: data.generatedPrompt,
          scripts: data.scripts || [],
          selectedScriptIndex: -1,
          createdAt: Timestamp.now()
        };

        await setDoc(doc(db, collPath, newHistId), payload);
        setActiveHistoryId(newHistId);
        fetchHistories(user.uid);
      }

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Đã xảy ra sự cố đột ngột trong quá trình tạo kịch bản. Vui lòng kiểm tra lại cấu hình hoặc kết nối mạng.");
    } finally {
      setGenerating(false);
    }
  };

  const clearForm = () => {
    setProductName("");
    setTargetAudience("");
    setVideoGoal("");
    setSpeakingModel(initialSpeaking);
    setGeneratedPrompt("");
    setScripts([]);
    setSelectedScriptIndex(-1);
    setActiveHistoryId(null);
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-950 via-purple-950 to-indigo-950 text-slate-100 flex flex-col font-sans relative overflow-x-hidden selection:bg-purple-500/30 selection:text-purple-100">
      
      {/* Background Decorative Ambient Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* 1. BRANDING & HEADER NAVIGATION */}
      <header className="h-16 border-b border-white/10 backdrop-blur-md bg-white/5 px-6 sticky top-0 z-50 flex items-center justify-between shrink-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
          
          {/* Logo Brand Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70 leading-none">Speak Content AI</h1>
                <span className="bg-purple-500/20 text-purple-300 font-mono text-[9px] font-bold px-2 py-0.5 rounded-full">Dell Hymes</span>
              </div>
              <p className="text-[10px] text-white/50 mt-1 hidden sm:block">Hệ thống tạo Prompt & 3 kịch bản video marketing chuẩn ngôn ngữ học xã hội</p>
            </div>
          </div>

          {/* User Authenticator Access Panel */}
          <div className="flex items-center gap-3">
            {/* View Favorites button */}
            <button
              onClick={() => setShowFavoritesModal(true)}
              id="view-favorites-modal-btn"
              className="bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/20 font-bold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer max-xs:px-2 max-xs:text-[10px]"
              title="Xem lại các kịch bản ưng ý đã lưu"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
              <span>Kịch bản ưng ý ({favoriteScripts.length})</span>
            </button>

            {loadingAuth ? (
              <div className="flex items-center gap-2 text-xs text-white/40">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Đang thiết lập...</span>
              </div>
            ) : user ? (
              <div className="flex items-center gap-2.5 bg-white/5 p-1.5 pr-3 rounded-xl border border-white/10 backdrop-blur-sm">
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt={user.displayName || "User Avatar"} 
                    className="w-7 h-7 rounded-lg border border-white/20"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-7 h-7 bg-purple-500/20 rounded-lg flex items-center justify-center text-xs font-bold text-purple-300">
                    {user.email?.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="text-left">
                  <span className="block text-xs font-bold text-white/90 truncate max-w-[120px]">{user.displayName || "Cộng tác viên"}</span>
                  <span className="block text-[8px] text-green-400 font-bold tracking-wider uppercase flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-green-400 animate-pulse"></span>
                    Đã đồng bộ
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  id="signout-brand-btn"
                  className="ml-2 p-1 text-white/40 hover:text-white/80 hover:bg-white/5 rounded transition-all"
                  title="Đăng xuất khỏi thiết bị"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                id="signin-brand-btn"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
              >
                <LogIn className="w-4 h-4" />
                <span>Đăng nhập với Google</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* 2. BODY CONTENT WORKSPACE */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start relative z-10">
        
        {/* Left Side: Creation Forms Area (7/12 cols) */}
        <section className="lg:col-span-7 space-y-6">
          
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-md">
            
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-5">
              <h2 className="text-base font-semibold text-white/90 flex items-center gap-2">
                <FileVideo className="w-5 h-5 text-purple-400" />
                <span>Cấu hình dự án video marketing</span>
              </h2>
              <button
                type="button"
                onClick={clearForm}
                id="reset-workspace-btn"
                className="text-xs text-white/40 hover:text-purple-300 flex items-center gap-1.5 cursor-pointer font-medium transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Đặt lại form</span>
              </button>
            </div>

            <form 
              onSubmit={(e) => e.preventDefault()} 
              className="space-y-6"
            >
              
              {/* Basic input metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5">
                    Tên sản phẩm / Dịch vụ (*)
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3.5 py-2.5 text-sm focus:ring-1 focus:ring-purple-400 focus:outline-none focus:border-purple-400 focus:bg-black/60 transition-all"
                    placeholder="e.g., Robot Lau Nhà Thông Minh Roborock Q5, Serum Rau Má Sáng Da Centella..."
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5">
                    Đối tượng khán giả mục tiêu
                  </label>
                  <input
                    type="text"
                    className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3.5 py-2.5 text-sm focus:ring-1 focus:ring-purple-400 focus:outline-none focus:border-purple-400 focus:bg-black/60 transition-all"
                    placeholder="e.g., Nhân viên văn phòng bận rộn, Các bà mẹ bỉm sữa..."
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5">
                    Mục tiêu chính của video (*)
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full bg-black/40 border border-white/10 text-white placeholder-white/30 rounded-xl px-3.5 py-2.5 text-sm focus:ring-1 focus:ring-purple-400 focus:outline-none focus:border-purple-400 focus:bg-black/60 transition-all"
                    placeholder="e.g., Tăng lượt đăng ký dùng thử miễn phí, Bán trực tiếp..."
                    value={videoGoal}
                    onChange={(e) => setVideoGoal(e.target.value)}
                  />
                </div>

              </div>

              {/* Hymes SPEAKING Bento section */}
              <div className="pt-5 border-t border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold flex items-center justify-center">8</span>
                  <label className="block text-xs font-semibold text-white/60 uppercase tracking-wider">
                    Thiết kế chi tiết mô hình SPEAKING (Dell Hymes)
                  </label>
                </div>

                <SpeakingBento
                  value={speakingModel}
                  onChange={setSpeakingModel}
                />
              </div>

              {/* Submit trigger button */}
              <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                
                {/* Cloud sync warning if not logged in */}
                {!user ? (
                  <p className="text-[11px] text-white/40 italic leading-relaxed">
                    💡 Đăng nhập Google để kịch bản tạo ra được lưu vĩnh viễn trên tài khoản của bạn!
                  </p>
                ) : (
                  <p className="text-[11px] text-green-400 font-medium flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-green-400 shrink-0" />
                    <span>Lịch sử kịch bản tự động đồng bộ đám mây</span>
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => handleGenerateScripts()}
                  disabled={generating}
                  id="submit-generate-scripts-btn"
                  className="w-full sm:w-auto bg-indigo-500 hover:bg-indigo-400 active:scale-[0.98] text-white font-bold text-sm px-6 py-3 rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {generating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Đang phân tích Dell Hymes...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Tạo Prompt & 3 Kịch Bản</span>
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>

        </section>

        {/* Right Side: Generated script display area & database statistics logs */}
        <section className="lg:col-span-5 space-y-6">
          
          {/* History records list */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-4">
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-widest pb-2 border-b border-white/10">
              Bộ lưu trữ kịch bản
            </h3>
            
            {user ? (
              <HistoryLog
                items={historyList}
                activeItemId={activeHistoryId}
                onSelect={handleSelectHistory}
                onDelete={handleDeleteHistory}
              />
            ) : (
              <div className="p-5 text-center bg-white/5 border border-white/5 rounded-xl space-y-3">
                <Info className="w-6 h-6 text-purple-400 mx-auto" />
                <h4 className="text-xs font-semibold text-white/90">Lưu lịch sử từ xa</h4>
                <p className="text-[11px] text-white/50 max-w-[240px] mx-auto leading-relaxed">
                  Bạn đang sử dụng chế độ Khách. Đăng nhập để kích hoạt đồng bộ đám mây và quản lý lịch sử tạo kịch bản của bạn.
                </p>
                <button
                  type="button"
                  onClick={handleLogin}
                  id="signin-guest-btn"
                  className="bg-white/10 hover:bg-white/15 text-white border border-white/15 text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all inline-block cursor-pointer"
                >
                  Liên kết tài khoản Google
                </button>
              </div>
            )}
          </div>

          {/* ACTIVE outcomes / results */}
          {generating ? (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 shadow-xl text-center space-y-3 backdrop-blur-md">
              <RefreshCw className="w-10 h-10 text-purple-400 animate-spin mx-auto" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white/90">Đang sinh nội dung học sâu</h4>
                <p className="text-xs text-white/50 max-w-[280px] mx-auto leading-relaxed">
                  Sử dụng mô hình ngôn ngữ lớn <strong>Gemini 3.5-flash</strong> sắp đặt bố cục tiếng Việt trơn tru... Có thể mất 15s.
                </p>
              </div>
            </div>
          ) : scripts.length > 0 ? (
            <ScriptPreview
              masterPrompt={generatedPrompt}
              scripts={scripts}
              selectedScriptIndex={selectedScriptIndex}
              onSelectScript={handleSelectScriptChoice}
              onSaveFavoriteScript={handleSaveFavoriteScript}
              isFavorited={isScriptFavorited}
            />
          ) : (
            <div className="bg-white/5 border border-dashed border-white/10 rounded-2xl p-12 shadow-xl text-center text-white/40 backdrop-blur-md">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-3 text-white/20">
                <BookOpen className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-white/60">Chưa có kịch bản hoạt động</p>
              <p className="text-xs text-white/40 mt-1.5 max-w-[260px] mx-auto leading-relaxed">
                Điền thông tin và nhấn nút <strong>"Tạo Prompt & 3 Kịch Bản"</strong> ở bên để phân tách hội thoại và ngắm nhìn kết quả!
              </p>
            </div>
          )}

        </section>

      </main>

      {/* 3. APP FOOTER STATS */}
      <footer className="border-t border-white/10 py-6 px-6 mt-12 text-center text-xs text-white/45 bg-black/10 backdrop-blur-sm relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 Speak Content AI. Bảo lưu tất cả quyền học thuật & quảng cáo.</p>
          <div className="flex items-center gap-4">
            <a href="https://vi.wikipedia.org/wiki/Dell_Hymes" target="_blank" rel="noreferrer" className="hover:text-purple-300 transition-all flex items-center gap-1">
              <span>Tìm hiểu Dell Hymes</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span>•</span>
            <span className="font-mono text-[10px] text-white/30">Version 1.0 (Enterprise Firebase Hub)</span>
          </div>
        </div>
      </footer>

      <FavoritesModal
        isOpen={showFavoritesModal}
        onClose={() => setShowFavoritesModal(false)}
        favorites={favoriteScripts}
        onRemoveFavorite={handleRemoveFavoriteById}
      />

    </div>
  );
}
