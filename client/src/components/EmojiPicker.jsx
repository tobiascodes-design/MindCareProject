import { useState, useRef, useEffect, useCallback } from 'react';
import { SmilePlus } from 'lucide-react';

const EMOJI_CATEGORIES = {
  'Smileys': ['😀','😂','🥹','😊','🥰','😍','🤩','😘','😋','🤔','😢','😭','😤','🥺','😴','🤯','🥳','😎','🤗','🫠','😇','🙃','🙄','😬','😮‍💨','🤫','🫡','🤭','😈','💀'],
  'Hearts': ['❤️','🧡','💛','💚','💙','💜','🩷','🤍','🖤','💔','❤️‍🔥','💕','💞','💓','💗','💖','💘','💝','🫶','🤝','🫂','👍','👋'],
  'Nature': ['🌿','🌸','🌺','🌻','🌷','🍀','🌙','⭐','☀️','🌈','🌊','🦋','🐝','🐱','🐶','🐻','🦊','🐸','🐝','🌍','🪴','🌾','🍂','🫧'],
  'Objects': ['🎵','🎶','✨','💫','🔥','💡','🕯️','☕','🍵','📚','📝','✏️','🎯','🏆','🕊️','🎨','🧘','💪','🙏','🫶','⏰','📌','🔮','💎'],
  'Hands': ['👍','👎','👏','🙌','🤝','💪','🫶','❤️‍🩹','🤞','✌️','🫡','👋','🤙','👊','✋','🫰','🤌','👆','👇','👈','👉','☝️','🫵'],
  'Flags': ['🏳️‍🌈','🏳️‍⚧️','💛','💙','💜','🩷','🧡','💚','❤️'],
};

const EMOJI_CATEGORIES_LIST = Object.keys(EMOJI_CATEGORIES);

export default function EmojiPicker({ onSelect, className = '' }) {
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(0);
  const ref = useRef(null);

  const handleClickOutside = useCallback((e) => {
    if (ref.current && !ref.current.contains(e.target)) {
      setOpen(false);
    }
  }, []);

  useEffect(() => {
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, handleClickOutside]);

  const handleSelect = (emoji) => {
    onSelect(emoji);
    setOpen(false);
  };

  return (
    <div className={`relative inline-block ${className}`} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
        title="Add emoji"
      >
        <SmilePlus className="w-5 h-5" />
      </button>

      {open && (
        <div className="absolute z-50 bottom-full mb-2 left-1/2 -translate-x-1/2 w-[280px] bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Category tabs */}
          <div className="flex border-b border-gray-100 px-1 pt-1 gap-0.5 overflow-x-auto">
            {EMOJI_CATEGORIES_LIST.map((cat, i) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(i)}
                className={`text-[10px] px-2 py-1 rounded-t-md whitespace-nowrap transition-colors ${
                  i === activeCategory
                    ? 'bg-purple-100 text-purple-700 font-medium'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Emoji grid */}
          <div className="p-2 grid grid-cols-8 gap-0.5 max-h-[160px] overflow-y-auto">
            {EMOJI_CATEGORIES[EMOJI_CATEGORIES_LIST[activeCategory]].map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleSelect(emoji)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-purple-50 text-lg transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}