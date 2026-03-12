import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';

interface AddCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (cardData: { holder: string; number: string; expiry: string; cvc: string }) => void;
    isProcessing: boolean;
}

const AddCardModal: React.FC<AddCardModalProps> = ({ isOpen, onClose, onSubmit, isProcessing }) => {
    const [newCard, setNewCard] = useState({ number: '', expiry: '', cvc: '', holder: '' });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(newCard);
        // Reset form after submit if successful? Or let parent handle closing.
        // We'll keep state for now, parent closes modal which unmounts or hides.
        // If hidden, state persists. If unmounted, resets.
        // Here it's conditional rendering in parent, so it remounts and resets. Perfect.
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !isProcessing && onClose()}></div>
            <div className="relative w-full max-w-md bg-white dark:bg-surface rounded-3xl shadow-2xl animate-[fadeIn_0.3s] border border-gray-200 dark:border-white/10 overflow-hidden flex flex-col">

                <div className="p-6 border-b border-gray-100 dark:border-white/5 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add New Card</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase">Card Holder</label>
                        <input
                            required
                            type="text"
                            placeholder="JOHN DOE"
                            value={newCard.holder}
                            onChange={(e) => setNewCard({ ...newCard, holder: e.target.value.toUpperCase() })}
                            className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary transition-all"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase">Card Number</label>
                        <input
                            required
                            type="text"
                            placeholder="0000 0000 0000 0000"
                            maxLength={19}
                            value={newCard.number}
                            onChange={(e) => setNewCard({ ...newCard, number: e.target.value })}
                            className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary transition-all"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase">Expiry</label>
                            <input
                                required
                                type="text"
                                placeholder="MM/YY"
                                maxLength={5}
                                value={newCard.expiry}
                                onChange={(e) => setNewCard({ ...newCard, expiry: e.target.value })}
                                className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase">CVC</label>
                            <input
                                required
                                type="text"
                                placeholder="123"
                                maxLength={3}
                                value={newCard.cvc}
                                onChange={(e) => setNewCard({ ...newCard, cvc: e.target.value })}
                                className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-primary transition-all"
                            />
                        </div>
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={isProcessing}
                            className="w-full py-4 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2"
                        >
                            {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Save Card'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddCardModal;
