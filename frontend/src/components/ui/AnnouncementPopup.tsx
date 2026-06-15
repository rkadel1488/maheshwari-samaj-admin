import React from 'react';
import { X, Megaphone } from 'lucide-react';
import { CommunityPost } from '../../types';
import { formatDate } from '../../utils/format';

interface Props {
  announcements: CommunityPost[];
  onClose: (ids: string[]) => void;
}

const TYPE_LABEL: Record<string, string> = {
  ANNOUNCEMENT: 'Announcement',
  NEWS: 'News',
  NOTICE: 'Notice',
};

export function AnnouncementPopup({ announcements, onClose }: Props) {
  if (announcements.length === 0) return null;

  const ids = announcements.map((a) => a.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={() => onClose(ids)} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden">
        <div className="bg-maroon-800 px-5 py-4 flex items-center gap-3 text-white flex-shrink-0">
          <Megaphone size={20} />
          <span className="font-semibold text-base">
            {announcements.length === 1 ? 'New Announcement' : `${announcements.length} New Announcements`}
          </span>
          <button
            onClick={() => onClose(ids)}
            className="ml-auto p-1 rounded-lg hover:bg-maroon-700 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="overflow-y-auto divide-y divide-gray-100">
          {announcements.map((post) => (
            <div key={post.id} className="px-5 py-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-gold-500">
                  {TYPE_LABEL[post.type] ?? post.type}
                </span>
                <span className="text-xs text-gray-400">
                  {formatDate(post.publishedAt ?? post.createdAt)}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{post.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{post.content}</p>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 border-t border-gray-100 flex-shrink-0">
          <button
            onClick={() => onClose(ids)}
            className="w-full py-2 bg-maroon-800 text-white rounded-xl text-sm font-medium hover:bg-maroon-700 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
