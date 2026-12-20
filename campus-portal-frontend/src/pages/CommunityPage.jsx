import { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Pencil, Plus, Search, Trash2, User } from 'lucide-react';
import { communityApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Badge from '../components/common/Badge';
import ConfirmModal from '../components/common/ConfirmModal';
import Modal from '../components/common/Modal';
import { CardGridSkeleton, EmptyState } from '../components/common/Skeletons';

export default function CommunityPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [posts, setPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState(user?.name || '');
  const [company, setCompany] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Detail & Delete modal state
  const [selectedPost, setSelectedPost] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isPostOwner = (post) =>
    Boolean(
      user?.email &&
        post?.authorEmail &&
        user.email.trim().toLowerCase() === post.authorEmail.trim().toLowerCase()
    );

  const loadPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await communityApi.getAll();
      const list = Array.isArray(res.data) ? res.data : [];
      setPosts([...list].reverse());
    } catch {
      setError('Unable to load community posts right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setName(user?.name || '');
    setCompany('');
    setContent('');
    setModalOpen(true);
  };

  const openEditModal = (post) => {
    setEditingId(post.id);
    setName(post.name || user?.name || '');
    setCompany(post.company || post.Company || '');
    setContent(post.content || '');
    setSelectedPost(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    setError('');
    const payload = {
      name: name.trim() || user?.name || 'Campus Member',
      company: company.trim() || 'General',
      content: content.trim(),
    };
    try {
      if (editingId) {
        await communityApi.update(editingId, payload);
        toast.success('Post updated.');
      } else {
        await communityApi.create(payload);
        toast.success('Post shared with the community.');
      }
      setModalOpen(false);
      setEditingId(null);
      await loadPosts();
    } catch (err) {
      setError(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          (editingId ? 'Failed to update post.' : 'Failed to publish post.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeleting(true);
    setError('');
    try {
      await communityApi.remove(confirmDeleteId);
      setPosts((prev) => prev.filter((p) => p.id !== confirmDeleteId));
      if (selectedPost?.id === confirmDeleteId) {
        setSelectedPost(null);
      }
      toast.success('Post deleted.');
      setConfirmDeleteId(null);
    } catch (err) {
      toast.error(
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
          'Failed to delete post.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) => {
      const postCompany = (p.company || p.Company || '').toLowerCase();
      const postName = (p.name || '').toLowerCase();
      const postContent = (p.content || '').toLowerCase();
      return postCompany.includes(q) || postName.includes(q) || postContent.includes(q);
    });
  }, [posts, searchQuery]);

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h1 className="text-[19px] font-bold tracking-tight text-slate-900">Community</h1>
          <span className="text-[12.5px] font-medium tabular-nums text-slate-400">
            {loading ? '...' : `${filteredPosts.length} posts`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by company or keyword..."
              className="syncra-input pl-8 h-[34px] w-56 sm:w-64 text-[12.5px]"
            />
          </div>

          <button type="button" onClick={openCreateModal} className="syncra-btn-primary">
            <Plus className="w-3.5 h-3.5" />
            Share Post
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-[12.5px] text-rose-700 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Community Feed */}
      {loading ? (
        <CardGridSkeleton count={3} columns="md:grid-cols-2 lg:grid-cols-3" />
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={searchQuery ? 'No matching posts found' : 'No community posts yet'}
          description={
            searchQuery
              ? 'Try another company name or keyword.'
              : 'Be the first to share an interview experience, prep tip, or campus update.'
          }
          action={
            !searchQuery && (
              <button type="button" onClick={openCreateModal} className="syncra-btn-primary">
                <Plus className="w-3.5 h-3.5" />
                Share Post
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPosts.map((post, idx) => {
            const companyLabel = post.company || post.Company || 'Community Post';
            const authorLabel = post.name || 'Campus Member';
            const canEditOrDelete = isPostOwner(post);
            const avatarUrl =
              post.authorProfilePictureUrl ||
              (canEditOrDelete ? user?.profilePictureUrl || user?.ProfilePictureUrl : '');
            const initial = authorLabel.trim().charAt(0).toUpperCase() || 'U';
            return (
              <div
                key={post.id || idx}
                onClick={() => setSelectedPost(post)}
                className="syncra-card syncra-card-hover p-4 sm:p-4.5 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-zinc-950 dark:bg-white text-white dark:text-black text-[13px] font-semibold flex items-center justify-center shrink-0 ring-1 ring-zinc-200 dark:ring-white/15">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={authorLabel}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{initial}</span>
                      )}
                    </div>
                    <Badge tone="blue">{authorLabel}</Badge>
                  </div>

                  <h3 className="text-[14px] font-semibold text-slate-900 mt-2.5">
                    {companyLabel}
                  </h3>
                  <p className="text-[12.5px] text-slate-600 mt-1 line-clamp-5 whitespace-pre-line">
                    {post.content}
                  </p>
                </div>

                <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11.5px] text-slate-500">
                  <span>{post.id ? `Post #${post.id}` : 'Community'}</span>
                  <div className="flex items-center gap-1">
                    {canEditOrDelete ? (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(post);
                          }}
                          className="syncra-btn-ghost px-2 h-7"
                          title="Edit post"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteId(post.id);
                          }}
                          className="syncra-btn-ghost px-2 h-7 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Delete post"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <span className="font-medium">Read more</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Post Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingId(null);
        }}
        title={editingId ? 'Edit Post' : 'Share with Community'}
        subtitle={
          editingId
            ? 'Update your community post details.'
            : 'Post an interview experience, placement tip, or campus discussion.'
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="syncra-field-label" htmlFor="community-name">
                Your Name
              </label>
              <input
                id="community-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Animesh Kumar"
                className="syncra-input"
              />
            </div>

            <div>
              <label className="syncra-field-label" htmlFor="community-company">
                Title / Company
              </label>
              <input
                id="community-company"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. MICROSOFT SDE INTERVIEW EXPERIENCE"
                className="syncra-input"
              />
            </div>
          </div>

          <div>
            <label className="syncra-field-label" htmlFor="community-content">
              Experience / Post
            </label>
            <textarea
              id="community-content"
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share interview rounds, questions asked, preparation tips, or thoughts..."
              className="syncra-textarea"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setEditingId(null);
              }}
              disabled={submitting}
              className="syncra-btn-ghost"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="syncra-btn-primary">
              {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Post'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Post Detail Modal */}
      <Modal
        isOpen={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
        title={selectedPost?.company || selectedPost?.Company || 'Community Post'}
        subtitle={`Shared by ${selectedPost?.name || 'Campus Member'}`}
        maxWidth="max-w-lg"
        closeOnBackdropClick
      >
        {selectedPost && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/10 text-[11.5px] font-medium text-zinc-700 dark:text-zinc-300">
                {selectedPost.authorProfilePictureUrl ? (
                  <img
                    src={selectedPost.authorProfilePictureUrl}
                    alt={selectedPost.name || 'Campus Member'}
                    className="w-5 h-5 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                )}
                {selectedPost.name || 'Campus Member'}
              </span>
            </div>

            <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/60 dark:bg-white/[0.02] p-4">
              <p className="text-[13px] text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                {selectedPost.content}
              </p>
            </div>

            <div className="pt-2 border-t border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-end gap-2">
              {isPostOwner(selectedPost) && (
                <>
                  <button
                    type="button"
                    onClick={() => openEditModal(selectedPost)}
                    className="syncra-btn-secondary inline-flex items-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(selectedPost.id)}
                    className="syncra-btn-ghost text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="syncra-btn-ghost"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={Boolean(confirmDeleteId)}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete post?"
        message="This will permanently remove your community post."
      />
    </div>
  );
}
