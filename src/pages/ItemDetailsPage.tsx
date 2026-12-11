import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Coins,
  HelpCircle,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, CategoryId } from '../data/seed';
import { useCampusStore } from '../store/useCampusStore';
import { calculateRequestEstimate, estimatePoints } from '../lib/rewards';
import { MobileShell } from '../components/layout/MobileShell';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { Stepper } from '../components/ui/Stepper';
import { CountUpNumber } from '../components/ui/CountUpNumber';
import { PointsInfoSheet } from '../components/ui/PointsInfoSheet';

export const ItemDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const draft = useCampusStore((s) => s.draft);
  const setDraftCategory = useCampusStore((s) => s.setDraftCategory);
  const addDraftItem = useCampusStore((s) => s.addDraftItem);
  const removeDraftItem = useCampusStore((s) => s.removeDraftItem);
  const showToast = useCampusStore((s) => s.showToast);

  const queryCat = searchParams.get('category') as CategoryId | null;
  const activeCategory: CategoryId =
    queryCat && CATEGORY_MAP[queryCat] ? queryCat : draft.selectedCategory;
  const categoryMeta = CATEGORY_MAP[activeCategory];

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [condition, setCondition] = useState(
    categoryMeta.conditions[1] || categoryMeta.conditions[0]
  );
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [nameError, setNameError] = useState('');
  const [pointsInfoOpen, setPointsInfoOpen] = useState(false);

  useEffect(() => {
    if (queryCat && CATEGORY_MAP[queryCat] && queryCat !== draft.selectedCategory) {
      setDraftCategory(queryCat);
    }
  }, [queryCat, draft.selectedCategory, setDraftCategory]);

  useEffect(() => {
    if (!categoryMeta.conditions.includes(condition)) {
      setCondition(categoryMeta.conditions[0]);
    }
  }, [activeCategory, categoryMeta.conditions, condition]);

  const currentItemEstimate = estimatePoints({
    category: activeCategory,
    condition,
    quantity,
  });

  // Live combined estimate: existing items in draft + currently edited item preview
  const previewItems = [
    ...draft.items.map((i) => ({
      category: i.category,
      condition: i.condition,
      quantity: i.quantity,
    })),
    { category: activeCategory, condition, quantity },
  ];
  const combinedSummary = calculateRequestEstimate(previewItems);
  const savedOnlySummary = calculateRequestEstimate(draft.items);

  const livePointsTotal =
    name.trim().length > 0 || draft.items.length === 0
      ? combinedSummary.total
      : savedOnlySummary.total;
  const liveBonusActive =
    name.trim().length > 0 || draft.items.length === 0
      ? combinedSummary.bundleBonus > 0
      : savedOnlySummary.bundleBonus > 0;

  const handleCategorySwitch = (catId: CategoryId) => {
    setDraftCategory(catId);
    const nextMeta = CATEGORY_MAP[catId];
    setCondition(nextMeta.conditions[0]);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      showToast('Please choose an image under 4 MB.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetCurrentFields = () => {
    setName('');
    setDescription('');
    setQuantity(1);
    setImageUrl(undefined);
    setNameError('');
  };

  const handleAddItem = () => {
    if (name.trim().length < 2) {
      setNameError('Enter an item name to add it to your pickup list.');
      return;
    }
    addDraftItem({
      category: activeCategory,
      name: name.trim(),
      description: description.trim(),
      quantity,
      condition,
      imageUrl,
    });
    resetCurrentFields();
    showToast('Item added to your pickup list.', 'success');
  };

  const handleContinue = () => {
    if (name.trim().length >= 2) {
      addDraftItem({
        category: activeCategory,
        name: name.trim(),
        description: description.trim(),
        quantity,
        condition,
        imageUrl,
      });
      resetCurrentFields();
      navigate('/request/schedule');
      return;
    }

    if (draft.items.length === 0) {
      setNameError('Add at least one item before choosing a pickup slot.');
      return;
    }

    navigate('/request/schedule');
  };

  return (
    <MobileShell>
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-bg/95 backdrop-blur-md px-4 py-3 border-b border-border/60">
        <button
          type="button"
          onClick={() => navigate('/home')}
          aria-label="Back to Home"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-sage-100 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
        </button>
        <div className="flex-1 pr-2">
          <Stepper
            currentStep={1}
            totalSteps={3}
            labels={['Item details', 'Schedule', 'Review']}
          />
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex-1 px-5 pt-5 pb-32 space-y-5"
      >
        <div>
          <h1 className="font-display text-[25px] font-medium text-ink leading-tight">
            What are you sending?
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-muted">
            You can add multiple items to one pickup request.
          </p>
        </div>

        {/* Live Cycle Points Row */}
        <Card tone="sage" padding="sm" className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-forest text-white">
                <Coins className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-[13.5px] font-semibold text-ink">
                  You could earn{' '}
                  <span className="text-forest">
                    <CountUpNumber value={livePointsTotal} /> points
                  </span>
                </p>
                <p className="text-[11.5px] text-ink-muted">
                  This item: {currentItemEstimate.unitPoints} pts × {quantity}
                  {liveBonusActive ? ' · includes +20 mixed bundle bonus' : ''}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPointsInfoOpen(true)}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-forest hover:underline cursor-pointer pl-10"
          >
            <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
            How points work for {categoryMeta.shortLabel}
          </button>
        </Card>

        {/* Category Pills */}
        <div>
          <span className="block text-[12.5px] font-medium text-ink-muted mb-2">
            Category
          </span>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat.id}
                selected={activeCategory === cat.id}
                onClick={() => handleCategorySwitch(cat.id)}
                className="shrink-0"
              >
                {cat.shortLabel}
              </Chip>
            ))}
          </div>
        </div>

        {/* Item Form Card */}
        <Card tone="white" padding="md" className="space-y-4">
          <div>
            <label
              htmlFor="item-name"
              className="block text-[13px] font-medium text-ink mb-1.5"
            >
              Item name
            </label>
            <input
              id="item-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError('');
              }}
              placeholder={categoryMeta.placeholderItem}
              className="w-full min-h-[48px] rounded-[16px] border border-border bg-bg/60 px-3.5 text-[16px] text-ink placeholder:text-ink-subtle"
            />
            {nameError && (
              <p className="mt-1 text-[12.5px] text-danger">{nameError}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="item-desc"
              className="block text-[13px] font-medium text-ink mb-1.5"
            >
              Brief note <span className="text-ink-subtle font-normal">(optional)</span>
            </label>
            <textarea
              id="item-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Size, model, or anything helpful for reuse sorting"
              className="w-full rounded-[16px] border border-border bg-bg/60 p-3.5 text-[16px] text-ink placeholder:text-ink-subtle resize-none"
            />
          </div>

          {/* Quantity stepper */}
          <div className="flex items-center justify-between pt-1">
            <div>
              <span className="block text-[13px] font-medium text-ink">
                Quantity
              </span>
              <span className="text-[12px] text-ink-subtle">
                Approximate count or pieces
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-bg p-1">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-sage-100 cursor-pointer"
              >
                <Minus className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <span className="min-w-[26px] text-center text-[15px] font-semibold text-ink">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-sage-100 cursor-pointer"
              >
                <Plus className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Category-sensitive Condition Chips */}
          <div>
            <span className="block text-[13px] font-medium text-ink mb-2">
              Condition ({categoryMeta.shortLabel})
            </span>
            <div className="flex flex-wrap gap-2">
              {categoryMeta.conditions.map((cond) => (
                <Chip
                  key={cond}
                  selected={condition === cond}
                  onClick={() => setCondition(cond)}
                >
                  {cond}
                </Chip>
              ))}
            </div>
          </div>

          {/* Optional Image Upload */}
          <div>
            <span className="block text-[13px] font-medium text-ink mb-2">
              Photo <span className="text-ink-subtle font-normal">(optional)</span>
            </span>
            {imageUrl ? (
              <div className="relative inline-block overflow-hidden rounded-[16px] border border-border">
                <img
                  src={imageUrl}
                  alt="Uploaded item preview"
                  className="h-24 w-32 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl(undefined)}
                  aria-label="Remove uploaded photo"
                  className="absolute top-1.5 right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-ink/75 text-white cursor-pointer"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            ) : (
              <label className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-dashed border-forest/40 bg-sage-50/70 px-4 py-2 text-[13.5px] font-medium text-forest hover:bg-sage-100/70 transition-colors cursor-pointer">
                <Camera className="h-4 w-4" strokeWidth={1.75} />
                Attach photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          <Button
            variant="secondary"
            fullWidth
            onClick={handleAddItem}
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
            Add item to pickup list
          </Button>
        </Card>

        {/* Live Summary List */}
        {draft.items.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[18px] font-medium text-ink">
                Items in this request ({draft.items.length})
              </h2>
              <span className="text-[12.5px] font-semibold text-forest">
                +{savedOnlySummary.total} pts
              </span>
            </div>
            {draft.items.map((item) => {
              const meta = CATEGORY_MAP[item.category];
              return (
                <Card
                  key={item.id}
                  tone="white"
                  padding="sm"
                  className="flex items-center gap-3"
                >
                  <img
                    src={item.imageUrl || meta.image}
                    alt={item.name}
                    className="h-14 w-14 shrink-0 rounded-[14px] object-cover bg-sage-100"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] font-medium text-ink truncate">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-ink-muted">
                      {meta.shortLabel} · Qty {item.quantity} · {item.condition} ·{' '}
                      <span className="font-semibold text-forest">
                        +{item.estimatedPoints} pts
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeDraftItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-danger/10 hover:text-danger transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </Card>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 bg-gradient-to-t from-bg via-bg/95 to-transparent px-5 pt-4 pb-3">
        <Button
          variant="accent"
          size="lg"
          fullWidth
          onClick={handleContinue}
        >
          Continue to Schedule
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </Button>
      </div>

      <PointsInfoSheet
        open={pointsInfoOpen}
        onClose={() => setPointsInfoOpen(false)}
        focusCategory={activeCategory}
      />
    </MobileShell>
  );
};
