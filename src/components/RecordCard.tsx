import { Badge, Card, Group, Text } from "@mantine/core";
import { IconMessageCircle } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import type { Record } from "../types/api";
import { VoteButtons } from "./VoteButtons";

export function RecordCard({ record }: { record: Record }) {
  return (
    <Card withBorder padding="md" radius="md">
      <Group align="flex-start" wrap="nowrap" gap="md">
        <VoteButtons recordId={record.id} score={record.score} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <Group justify="space-between" mb={4}>
            <Text
              component={Link}
              to={`/records/${record.id}`}
              fw={600}
              size="md"
              lineClamp={1}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              {record.title}
            </Text>
            <Badge variant="light" size="sm">
              {record.source}
            </Badge>
          </Group>
          <Text size="sm" c="dimmed" lineClamp={2}>
            {record.body}
          </Text>
          <Group gap="xs" mt="xs">
            <IconMessageCircle size={14} />
            <Text size="xs" c="dimmed">
              {record.comment_count} {record.comment_count === 1 ? "comment" : "comments"}
            </Text>
          </Group>
        </div>
      </Group>
    </Card>
  );
}
