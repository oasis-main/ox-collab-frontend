import { ActionIcon, Group, Text } from "@mantine/core";
import { IconArrowDown, IconArrowUp } from "@tabler/icons-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export function VoteButtons({ recordId, score }: { recordId: number; score: number }) {
  const qc = useQueryClient();
  const vote = useMutation({
    mutationFn: (value: -1 | 0 | 1) => api.vote(recordId, value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["records"] });
      qc.invalidateQueries({ queryKey: ["record", recordId] });
    },
  });

  return (
    <Group gap={4}>
      <ActionIcon
        variant="subtle"
        color="orange"
        onClick={() => vote.mutate(1)}
        loading={vote.isPending}
        aria-label="Upvote"
      >
        <IconArrowUp size={18} />
      </ActionIcon>
      <Text size="sm" fw={600} ta="center" w={28}>
        {score}
      </Text>
      <ActionIcon
        variant="subtle"
        color="blue"
        onClick={() => vote.mutate(-1)}
        loading={vote.isPending}
        aria-label="Downvote"
      >
        <IconArrowDown size={18} />
      </ActionIcon>
    </Group>
  );
}
