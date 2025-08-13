'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Image from 'next/image';
import Link from 'next/link';
import { toast } from 'react-toastify';

interface Bookmark {
  id: number;
  createdAt: string;
  post: {
    id: number;
    title: string;
    slug: string;
    description: string;
    coverImage?: string;
    createdAt: string;
    author: {
      name: string;
    };
  };
}

export default function BookmarksPage() {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载收藏列表
  const loadBookmarks = async () => {
    try {
      const response = await fetch('/api/bookmarks', {
        credentials: 'include',
      });
      const data = await response.json();

      if (data.success) {
        setBookmarks(data.bookmarks || []);
      } else {
        toast.error(data.message || '加载收藏失败');
      }
    } catch (error) {
      console.error('加载收藏失败:', error);
      toast.error('加载收藏失败');
    } finally {
      setLoading(false);
    }
  };

  // 取消收藏
  const removeBookmark = async (postId: number) => {
    try {
      const response = await fetch(`/api/bookmarks/${postId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      const data = await response.json();

      if (data.success) {
        setBookmarks(prev => prev.filter(bookmark => bookmark.post.id !== postId));
        toast.success('取消收藏成功');
      } else {
        toast.error(data.message || '取消收藏失败');
      }
    } catch (error) {
      console.error('取消收藏失败:', error);
      toast.error('取消收藏失败');
    }
  };

  useEffect(() => {
    if (user) {
      loadBookmarks();
    }
  }, [user]);

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-8">
      <h2 className="text-xl font-medium mb-6">我的收藏</h2>
      
      {bookmarks.length > 0 ? (
        <div className="grid grid-cols-1 gap-6">
          {bookmarks.map((bookmark) => (
            <div key={bookmark.id} className="flex border border-gray-100 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
              {/* 文章封面图 */}
              <div className="w-1/4 relative h-auto min-h-[120px]">
                <Image
                  src={bookmark.post.coverImage || '/images/default-post-cover.jpg'}
                  alt={bookmark.post.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100px, 200px"
                />
              </div>
              
              {/* 文章信息 */}
              <div className="w-3/4 p-5 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <Link 
                    href={`/blog/${bookmark.post.slug}`}
                    className="text-lg font-medium text-blue-600 hover:underline"
                  >
                    {bookmark.post.title}
                  </Link>
                  <span className="text-sm text-gray-500">
                    收藏于 {formatDate(bookmark.createdAt)}
                  </span>
                </div>
                
                <p className="text-gray-700 text-sm mb-4 line-clamp-2">
                  {bookmark.post.description || '暂无描述'}
                </p>

                <div className="flex justify-between items-end mt-auto">
                  <div className="text-xs text-gray-500">
                    作者: {bookmark.post.author.name} · 发布于 {formatDate(bookmark.post.createdAt)}
                  </div>
                  <button
                    onClick={() => removeBookmark(bookmark.post.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                  >
                    取消收藏
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📚</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">暂无收藏</h3>
          <p className="text-gray-600 mb-6">您还没有收藏任何文章</p>
          <Link 
            href="/blog"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            去逛逛博客
          </Link>
        </div>
      )}
    </div>
  );
}