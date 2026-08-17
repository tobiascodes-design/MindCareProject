import { useState } from 'react';
import { api } from '../integrations/api';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';

const REACTIONS = [
  { type: 'hug', emoji: '🫂', label: 'Hug' },
  { type: 'strength', emoji: '💪', label: 'Strength' },
  { type: 'heart', emoji: '❤️', label: 'Heart' },
  { type: 'prayer', emoji: '🙏', label: 'Prayer' },
  { type: 'star', emoji: '⭐', label: 'Star' },
  { type: 'rainbow', emoji: '🌈', label: 'Rainbow' },
];

const SupportReactions = ({ postId, reactions = {}, userReactions = [], onReactionUpdate }) => {
  const [processing, setProcessing] = useState(false);

  const handleReaction = async (type) => {
    if (processing) return;
    setProcessing(true);
    try {
      const res = await api.put(`/posts/${postId}/reaction`, { type });
      if (onReactionUpdate) {
        onReactionUpdate(res.data.reactions, res.data.userReactions);
      }
    } catch (err) {
      console.error('Failed to react:', err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <TooltipProvider>
      <div className="flex gap-1 flex-wrap">
        {REACTIONS.map(({ type, emoji, label }) => {
          const count = reactions[type]?.count || 0;
          const isActive = userReactions.includes(type);

          return (
            <Tooltip key={type}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => handleReaction(type)}
                  disabled={processing}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm transition-all ${
                    isActive
                      ? 'bg-purple-100 border border-purple-300 text-purple-700'
                      : 'bg-gray-100 border border-transparent hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  <span>{emoji}</span>
                  {count > 0 && <span className="text-xs font-medium">{count}</span>}
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{label}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
};

export default SupportReactions;
