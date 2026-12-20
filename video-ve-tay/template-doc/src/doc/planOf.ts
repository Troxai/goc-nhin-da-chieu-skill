import { Plan, buildPlan } from '../plan';
import { CARD } from './theme';
import { DocVideo } from './types';

const plans = new Map<string, Plan>();
/** The board plan of one video (camera inside the square card), worked out once per page. */
export const planOf = (v: DocVideo): Plan => {
  if (!plans.has(v.id)) plans.set(v.id, buildPlan(v.board, CARD.w, CARD.h));
  return plans.get(v.id)!;
};
