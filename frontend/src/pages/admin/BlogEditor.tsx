import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon, X } from 'lucide-react';
import { blogService } from '../../services/blogService';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Markdown } from '../../components/ui/Markdown';
import { Textarea } from '../../components/ui/Textarea';

interface Format {
  label: string;
  open: string;
  close: string;
  placeholder: string;
  block?: boolean;
  perLine?: boolean;
}

const FORMATS: Record<string, Format> = {
  bold: { label: 'Bold', open: '**', close: '**', placeholder: 'bold text' },
  italic: { label: 'Italic', open: '*', close: '*', placeholder: 'italic text' },
  link: { label: 'Link', open: '[', close: '](https://)', placeholder: 'link text' },
  inlineCode: { label: 'Inline code', open: '`', close: '`', placeholder: 'code' },
  code: { label: 'Code block', open: '```\n', close: '\n```', placeholder: 'your code here', block: true },
  h2: { label: 'H2', open: '## ', close: '', placeholder: 'Heading', block: true },
  h3: { label: 'H3', open: '### ', close: '', placeholder: 'Subheading', block: true },
  list: { label: 'List', open: '- ', close: '', placeholder: 'list item', block: true, perLine: true },
  quote: { label: 'Quote', open: '> ', close: '', placeholder: 'quote', block: true, perLine: true },
};

export const BlogEditor: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    tags: '',
    content: ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [deleteImage, setDeleteImage] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (id) {
      loadBlog();
    }
  }, [id]);

  const loadBlog = async () => {
    try {
      const blog = await blogService.getById(id!);
      setFormData({
        title: blog.title,
        category: blog.category,
        tags: blog.tags || '',
        content: blog.content
      });
      const VITE_API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8888/api';
      const BACKEND_URL = String(VITE_API_URL).replace(/\/api\/?$/i, '');
      const makeFullUrl = (p?: string | null) => {
        if (!p) return null;
        if (p.startsWith('http://') || p.startsWith('https://')) return p;
        return `${BACKEND_URL}${p.startsWith('/') ? p : `/${p}`}`;
      };

      setImagePreview(blog.image_url && (blog.image_url.startsWith('http://') || blog.image_url.startsWith('https://'))
        ? blog.image_url
        : makeFullUrl(blog.image_url));
    } catch (error) {
      console.error('Failed to load blog:', error);
      alert('Failed to load blog post');
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setDeleteImage(false);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setDeleteImage(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const insertMarkdown = (kind: string) => {
    const textarea = contentRef.current;
    if (!textarea) return;

    const { selectionStart: start, selectionEnd: end, value } = textarea;
    const format = FORMATS[kind];
    const selected = value.substring(start, end) || format.placeholder;
    // Headings, lists, quotes and code blocks must start on their own line.
    const lead = format.block && start > 0 && value[start - 1] !== '\n' ? '\n\n' : '';
    const body = format.perLine
      ? selected.split('\n').map((line) => format.open + line).join('\n')
      : format.open + selected + format.close;

    setFormData({ ...formData, content: value.substring(0, start) + lead + body + value.substring(end) });

    setTimeout(() => {
      textarea.focus();
      const cursor = start + lead.length + body.length;
      textarea.setSelectionRange(cursor, cursor);
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('category', formData.category);
      formDataToSend.append('tags', formData.tags);
      formDataToSend.append('content', formData.content);
      
      if (imageFile) {
        formDataToSend.append('image', imageFile);
      }
      
      if (deleteImage && !imageFile) {
        formDataToSend.append('deleteImage', 'true');
      }

      if (id) {
        await blogService.update(parseInt(id), formDataToSend);
        alert('Blog updated successfully!');
      } else {
        await blogService.create(formDataToSend);
        alert('Blog created successfully!');
      }
      
      navigate('/admin/blog');
    } catch (error: any) {
      console.error('Failed to save blog:', error);
      alert(`Failed to save blog: ${error.message || 'Please try again.'}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => navigate('/admin/blog')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to List
            </Button>
            <h1 className="text-3xl font-bold text-warm-50">
              {id ? 'Edit Blog Post' : 'Create New Blog Post'}
            </h1>
          </div>
        </div>

        {/* Editor Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Title *
            </label>
            <Input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              placeholder="Enter blog title"
              className="text-lg"
            />
          </div>

          {/* Category and Tags */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Category
              </label>
              <Input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="e.g., Web Security, CTF"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tags (comma-separated)
              </label>
              <Input
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="e.g., XSS, SQL Injection"
              />
            </div>
          </div>

          {/* Featured Image */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Featured Image
            </label>
            <div className="flex gap-4 items-start">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageIcon className="h-4 w-4 mr-2" />
                Choose Image
              </Button>
              {imagePreview && (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-32 w-32 object-cover rounded border-2 border-navy-700"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Content Editor */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Content * (Markdown)
            </label>
            
            <div className="mb-3 flex flex-wrap gap-2 p-3 bg-navy-800 rounded-lg border border-navy-700">
              {Object.entries(FORMATS).map(([kind, format]) => (
                <Button key={kind} type="button" size="sm" variant="outline" onClick={() => insertMarkdown(kind)}>
                  {format.label}
                </Button>
              ))}
              <Button type="button" size="sm" className="ml-auto" onClick={() => setPreview(!preview)}>
                {preview ? 'Edit' : 'Preview'}
              </Button>
            </div>

            {preview && (
              <div className="p-6 rounded-lg border border-navy-700">
                <Markdown>{formData.content}</Markdown>
              </div>
            )}

            {/* Content Textarea */}
            <Textarea
              ref={contentRef}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              required
              rows={35}
              placeholder="Write your post in Markdown. Leave a blank line between paragraphs."
              className={`font-mono text-sm ${preview ? 'hidden' : ''}`}
              style={{ whiteSpace: 'pre-wrap' }}
            />
            
            <p className="text-xs text-slate-500 mt-2">
              Markdown with tables and task lists, like on GitHub. HTML tags are not rendered.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              disabled={saving}
              className="flex-1"
            >
              {saving ? 'Saving...' : (id ? 'Update Blog' : 'Create Blog')}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/admin/blog')}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
