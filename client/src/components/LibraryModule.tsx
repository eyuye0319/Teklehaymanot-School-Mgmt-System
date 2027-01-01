// src/components/LibraryModule.tsx
import React, { useState } from 'react';
import { BookOpen, Plus, Search, Filter, Calendar, Check, BookMarked, UserMinus } from 'lucide-react';
import { Book, BorrowRecord, Student } from '../../../shared/types';

interface LibraryModuleProps {
  books: Book[];
  borrowRecords: BorrowRecord[];
  students: Student[];
  onAddBook: (data: any) => Promise<void>;
  onBorrowBook: (bookId: string, studentId: string, dueDate: string) => Promise<void>;
  onReturnBook: (recordId: string) => Promise<void>;
}

export default function LibraryModule({
  books, borrowRecords, students, onAddBook, onBorrowBook, onReturnBook
}: LibraryModuleProps) {
  const [activeTab, setActiveTab] = useState<'books' | 'borrows'>('books');
  const [searchTerm, setSearchTerm] = useState('');

  // Book Form states
  const [showBookForm, setShowBookForm] = useState(false);
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookIsbn, setBookIsbn] = useState('');
  const [bookCategory, setBookCategory] = useState('Mathematics');
  const [bookQuantity, setBookQuantity] = useState('10');

  // Borrow Book modal states
  const [borrowingBook, setBorrowingBook] = useState<Book | null>(null);
  const [borrowStudentId, setBorrowStudentId] = useState('');
  const [borrowDueDate, setBorrowDueDate] = useState('');

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle || !bookAuthor || !bookIsbn) return;

    await onAddBook({
      title: bookTitle,
      author: bookAuthor,
      isbn: bookIsbn,
      category: bookCategory,
      quantity: Number(bookQuantity)
    });

    setBookTitle('');
    setBookAuthor('');
    setBookIsbn('');
    setShowBookForm(false);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!borrowingBook || !borrowStudentId) return;

    const limitDate = borrowDueDate || new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString().split('T')[0];
    await onBorrowBook(borrowingBook.id, borrowStudentId, limitDate);
    
    setBorrowingBook(null);
    setBorrowStudentId('');
    setBorrowDueDate('');
  };

  const filteredBooks = books.filter(b => {
    return b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
           b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
           b.isbn.includes(searchTerm);
  });

  const filteredBorrows = borrowRecords.filter(br => {
    return (br.bookTitle || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
           (br.studentName || '').toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-2 gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => { setActiveTab('books'); setSearchTerm(''); }}
            className={`px-4 py-2 font-display font-bold text-sm border-b-2 transition ${
              activeTab === 'books' ? 'border-brand-green-800 text-brand-green-900' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Books Inventory ({books.length})
          </button>
          <button
            onClick={() => { setActiveTab('borrows'); setSearchTerm(''); }}
            className={`px-4 py-2 font-display font-bold text-sm border-b-2 transition ${
              activeTab === 'borrows' ? 'border-brand-green-800 text-brand-green-900' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Borrow Ledger ({borrowRecords.length})
          </button>
        </div>

        <button
          onClick={() => setShowBookForm(!showBookForm)}
          className="bg-brand-green-600 hover:bg-brand-green-800 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm transition flex items-center gap-1.5 self-start"
        >
          <Plus className="w-4 h-4" /> Register New Book
        </button>
      </div>

      {/* Book Form */}
      {showBookForm && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2">
            Add Book to Library Inventory Catalog
          </h3>
          <form onSubmit={handleCreateBook} className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 mb-1">Book Title Name</label>
              <input
                type="text"
                required
                value={bookTitle}
                onChange={e => setBookTitle(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. Introduction to Modern Algebra"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Author Publisher</label>
              <input
                type="text"
                required
                value={bookAuthor}
                onChange={e => setBookAuthor(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="e.g. Dr. G. Lemma"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">ISBN Reference Code</label>
              <input
                type="text"
                required
                value={bookIsbn}
                onChange={e => setBookIsbn(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                placeholder="978-0131433104"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Subject Genre</label>
              <select
                value={bookCategory}
                onChange={e => setBookCategory(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Biology">Biology</option>
                <option value="English Language">English Language</option>
                <option value="Ethiopian History">Ethiopian History</option>
                <option value="Civics">Civics</option>
                <option value="General Fiction">General Fiction</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Shelf Quantity</label>
              <input
                type="number"
                required
                value={bookQuantity}
                onChange={e => setBookQuantity(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
                min="1"
                max="200"
              />
            </div>

            <div className="md:col-span-5 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBookForm(false)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-4 py-2 rounded-lg text-xs font-semibold"
              >
                Index Book Volume
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Checkout Book Modal Overlay */}
      {borrowingBook && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-sm w-full space-y-4 shadow-xl">
            <h4 className="font-display font-bold text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1.5 text-sm">
              <BookMarked className="w-4 h-4 text-brand-green-800" /> Checkout Book Volume
            </h4>
            <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-0.5">
              <p>BOOK TITLE: <strong className="text-slate-800">{borrowingBook.title}</strong></p>
              <p>ISBN: <strong className="text-slate-800 font-mono">{borrowingBook.isbn}</strong></p>
              <p>AVAILABILITY: <strong className="text-brand-green-800">{borrowingBook.availableQuantity} available</strong></p>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-500 mb-1">Borrowing Scholar</label>
                <select
                  required
                  value={borrowStudentId}
                  onChange={e => setBorrowStudentId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                >
                  <option value="">Select Borrower Student...</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.user?.name} ({s.studentId})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-500 mb-1">Due Return Date</label>
                <input
                  type="date"
                  value={borrowDueDate}
                  onChange={e => setBorrowDueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBorrowingBook(null)}
                  className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="bg-brand-green-800 hover:bg-brand-green-900 text-white px-3 py-1.5 rounded"
                >
                  Authorize Borrow
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search Filtering Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 text-xs w-full border border-slate-200 rounded-lg focus:outline-none focus:border-brand-green-600"
            placeholder={activeTab === 'books' ? "Search book titles, authors or ISBN registry codes..." : "Search borrowing ledger by student name or book title..."}
          />
        </div>
      </div>

      {/* View Output Logs */}
      {activeTab === 'books' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="p-4">Book Title & Author</th>
                  <th className="p-4">ISBN Reference</th>
                  <th className="p-4">Subject Genre</th>
                  <th className="p-4 text-center">Shelved Inventory</th>
                  <th className="p-4 text-center">In Stock Availability</th>
                  <th className="p-4 text-right">Lending Authority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {filteredBooks.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-5 h-5 text-slate-400 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-slate-800">{b.title}</p>
                          <p className="text-slate-400 text-[10px] mt-0.5">Written by {b.author}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono font-medium text-slate-400">{b.isbn}</td>
                    <td className="p-4">
                      <span className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded font-medium">
                        {b.category}
                      </span>
                    </td>
                    <td className="p-4 text-center font-bold text-slate-700">{b.quantity} volumes</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded font-mono font-bold ${
                        b.availableQuantity > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {b.availableQuantity} left
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {b.availableQuantity > 0 ? (
                        <button
                          onClick={() => { setBorrowingBook(b); setBorrowStudentId(''); }}
                          className="bg-brand-green-50 hover:bg-brand-green-100 text-brand-green-800 border border-brand-green-200 px-2 py-1 rounded font-bold text-[10px]"
                        >
                          Lend Book
                        </button>
                      ) : (
                        <span className="text-red-500 font-semibold text-[10px] italic">Checked Out</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold">
                  <th className="p-4">Borrowed Book Volume</th>
                  <th className="p-4">Lent Student Scholar</th>
                  <th className="p-4">Borrowed Date</th>
                  <th className="p-4">Due Return Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {filteredBorrows.map(br => (
                  <tr key={br.id} className="hover:bg-slate-50/50">
                    <td className="p-4 font-semibold text-slate-800">{br.bookTitle}</td>
                    <td className="p-4 font-medium text-slate-700">{br.studentName}</td>
                    <td className="p-4 font-mono text-slate-500">{br.borrowedAt}</td>
                    <td className="p-4 font-mono text-slate-500">{br.dueDate}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                        br.status === 'RETURNED' ? 'bg-green-100 text-green-800' :
                        br.status === 'OVERDUE' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {br.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {br.status === 'BORROWED' || br.status === 'OVERDUE' ? (
                        <button
                          onClick={() => onReturnBook(br.id)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-2 py-1 rounded font-bold text-[10px]"
                        >
                          Mark Returned
                        </button>
                      ) : (
                        <span className="text-green-600 font-semibold text-[10px] flex items-center justify-end gap-0.5">
                          <Check className="w-3.5 h-3.5" /> Returned ({br.returnedAt})
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
