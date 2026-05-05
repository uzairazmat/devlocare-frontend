import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { RatingStars } from '@/components/ui/rating-stars';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api/endpoints';
import { ApiError } from '@/lib/api/errors';
import { toast } from '@/stores/useToastStore';

interface Props {
  logId: number;
}

export function FeedbackBar({ logId }: Props) {
  const { t } = useTranslation();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const mut = useMutation({
    mutationFn: () =>
      api.feedback.submit({
        log_id: logId,
        helpfulness_rating: Math.max(1, Math.min(5, rating)) as 1 | 2 | 3 | 4 | 5,
        feedback_text: comment.trim() || null,
      }),
    onSuccess: () => {
      setSubmitted(true);
      toast.success('Thanks for your feedback');
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : t('errors.generic'));
    },
  });

  if (submitted) {
    return (
      <Card className="text-center text-sm text-text-muted">{t('actions.confirm')} ✓</Card>
    );
  }

  return (
    <Card className="space-y-3">
      <p className="text-sm font-medium text-text-heading">{t('chat.rateThis')}</p>
      <RatingStars value={rating} onChange={setRating} />
      <Textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Optional comment…"
        className="min-h-[80px]"
        maxLength={1000}
      />
      <div className="flex justify-end">
        <Button
          size="sm"
          disabled={rating < 1 || mut.isPending}
          onClick={() => mut.mutate()}
        >
          {t('actions.submit')}
        </Button>
      </div>
    </Card>
  );
}
