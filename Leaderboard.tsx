import React, { useState } from "react";
import { UserProfile, Friend } from "../types";
import { Trophy, UserPlus, Share2, Flame, Zap, Check } from "lucide-react";
import { copyText } from "../utils/api";
import { getEffectiveMultiplier } from "../utils/scoring";

interface LeaderboardProps {
  profile: UserProfile;
  friends: Friend[];
  onAddFriend: (friendName: string, friendTag: string) => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  profile,
  friends,
  onAddFriend
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [friendNameInput, setFriendNameInput] = useState("");
  const [friendTagInput, setFriendTagInput] = useState("");
  const [copied, setCopied] = useState(false);

  // Compile combined leaderboard (Self + Friends) sorted by points
  const selfFriend: Friend = {
    id: "self",
    username: profile.username + " (You)",
    userTag: profile.userTag,
    points: profile.points,
    streak: profile.streakDays,
    avatarSeed: profile.username,
    rankTitle: "Your Rank",
    isSelf: true
  };

  const combinedList = [...friends, selfFriend].sort((a, b) => b.points - a.points);
  const selfRankIndex = combinedList.findIndex((item) => item.isSelf);

  const handleCopyTag = async () => {
    if (await copyText(profile.userTag)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendNameInput.trim()) return;
    onAddFriend(
      friendNameInput.trim(),
      friendTagInput.trim() || `${friendNameInput.slice(0, 4).toUpperCase()}#${Math.floor(1000 + Math.random() * 9000)}`
    );
    setFriendNameInput("");
    setFriendTagInput("");
    setShowAddModal(false);
  };

  return (
    <div className="max-w-3xl mx-auto py-4">
      {/* Container */}
      <div className="bg-slate-900 border-2 border-cyan-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-cyan-500/10 text-slate-100">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-cyan-950 border border-cyan-500/50">
              <Trophy className="w-6 h-6 text-yellow-400" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-cyan-300">Local Friends Leaderboard</h2>
              <p className="text-xs text-slate-400">
                Compete with classmates & friends with username sharing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyTag}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-mono flex items-center gap-1.5 transition-all"
              title="Click to copy your unique username tag"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-cyan-400" />}
              <span>{profile.userTag}</span>
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 hover:brightness-110 transition-all shadow-md shadow-cyan-500/20"
            >
              <UserPlus className="w-3.5 h-3.5" /> Add Friend
            </button>
          </div>
        </div>

        {/* Self Rank Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/80 via-slate-900 to-fuchsia-950/80 border border-cyan-500/50 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center font-extrabold font-mono text-cyan-300 text-lg">
              #{selfRankIndex + 1}
            </div>
            <div>
              <p className="font-bold text-sm text-slate-100">{profile.username}</p>
              <p className="text-[11px] text-cyan-300 font-mono">
                {selfRankIndex === 0 ? "👑 Rank #1 Leader of the Board!" : `Advancing! ${combinedList[selfRankIndex - 1] ? (combinedList[selfRankIndex - 1].points - profile.points) + " pts to overtake " + combinedList[selfRankIndex - 1].username : "Top spot!"}`}
              </p>
            </div>
          </div>

          <div className="text-right font-mono">
            <p className="text-base font-extrabold text-yellow-400">{profile.points.toLocaleString()} PTS</p>
            <p className="text-[10px] text-fuchsia-300">{getEffectiveMultiplier(profile).toFixed(1)}x Multiplier</p>
          </div>
        </div>

        {/* Leaderboard Rankings List */}
        <div className="space-y-3">
          {combinedList.map((item, index) => {
            const isTop3 = index < 3;
            let rankBadge = `#${index + 1}`;
            let rowBorder = "border-slate-800 bg-slate-950/60";

            if (index === 0) {
              rankBadge = "🥇 1ST";
              rowBorder = "border-yellow-500/60 bg-gradient-to-r from-yellow-950/40 via-slate-900 to-slate-900 shadow-md shadow-yellow-500/10";
            } else if (index === 1) {
              rankBadge = "🥈 2ND";
              rowBorder = "border-slate-400/50 bg-slate-900/90";
            } else if (index === 2) {
              rankBadge = "🥉 3RD";
              rowBorder = "border-amber-700/50 bg-slate-900/80";
            }

            if (item.isSelf) {
              rowBorder += " ring-2 ring-cyan-400/80 bg-cyan-950/30";
            }

            return (
              <div
                key={item.id}
                className={`p-3 sm:p-4 rounded-2xl border transition-all flex items-center justify-between gap-2 ${rowBorder}`}
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <span className={`font-mono font-extrabold text-xs px-2.5 py-1 rounded-lg ${isTop3 ? "bg-slate-900 text-yellow-300 border border-yellow-500/30" : "text-slate-400"}`}>
                    {rankBadge}
                  </span>

                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-500 to-fuchsia-500 p-0.5 flex-shrink-0">
                    <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center font-extrabold text-xs text-cyan-300 font-mono">
                      {item.username.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-xs sm:text-sm text-slate-100 truncate">{item.username}</p>
                      {item.isSelf && <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/30 text-cyan-300 font-bold">YOU</span>}
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono">{item.userTag} • {item.rankTitle}</p>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <div className="flex items-center justify-end gap-1 font-extrabold text-yellow-400 text-sm sm:text-base">
                    <Zap className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    <span>{item.points.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-end gap-1 text-[10px] text-amber-300 font-semibold">
                    <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span>{item.streak}-day streak</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Add Friend Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-md w-full p-6 shadow-2xl text-slate-100">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="font-bold text-base text-cyan-300">Add Friend to Local Leaderboard</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-200">
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Friend's Username</label>
                  <input
                    type="text"
                    value={friendNameInput}
                    onChange={(e) => setFriendNameInput(e.target.value)}
                    placeholder="e.g., CyberRider_42"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">User Sharing Code / Tag (Optional)</label>
                  <input
                    type="text"
                    value={friendTagInput}
                    onChange={(e) => setFriendTagInput(e.target.value)}
                    placeholder="e.g., CYBER#4910"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 font-bold text-xs uppercase tracking-wider"
                  >
                    Add to Board
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
