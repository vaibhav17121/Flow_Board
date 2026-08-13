import type { BoardDetail, CardWithContext, ViewCard } from "@/types";

export function boardToViewCards(board: BoardDetail): ViewCard[] {
  return board.lists.flatMap((list) =>
    list.cards.map((card) => ({
      id: card.id,
      title: card.title,
      board_id: board.id,
      board_name: board.name,
      list_id: list.id,
      list_name: list.name,
      priority: card.priority,
      start_date: card.start_date,
      due_date: card.due_date,
      completed_at: card.completed_at,
      assignees: card.assignees,
      labels: card.labels,
    })),
  );
}

export function contextCardsToViewCards(cards: CardWithContext[]): ViewCard[] {
  return cards.map((card) => ({ ...card }));
}