import { Avatar, Box, Button, Group, Stack, Text, Textarea } from "@mantine/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { api } from "../api/client";
import type { Comment } from "../types/api";

function CommentNode({
  comment,
  recordId,
  depth = 0,
}: {
  comment: Comment;
  recordId: number;
  depth?: number;
}) {
  const [replying, setReplying] = useState(false);
  const [body, setBody] = useState("");
  const qc = useQueryClient();

  const reply = useMutation({
    mutationFn: () => api.createComment(recordId, body, comment.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["comments", recordId] });
      qc.invalidateQueries({ queryKey: ["record", recordId] });
      setReplying(false);
      setBody("");
    },
  });

  return (
    <Box style={{ marginLeft: depth === 0 ? 0 : 16, borderLeft: depth ? "2px solid #e0e0e0" : "none", paddingLeft: depth ? 12 : 0 }}>
      <Group align="flex-start" gap="sm" mt="sm">
        <Avatar size="sm" radius="xl">
          {comment.user_name.slice(0, 2).toUpperCase()}
        </Avatar>
        <div style={{ flex: 1 }}>
          <Group gap="xs">
            <Text size="sm" fw={600}>
              {comment.user_name}
            </Text>
            <Text size="xs" c="dimmed">
              {new Date(comment.created_at).toLocaleString()}
            </Text>
          </Group>
          <Box className="markdown-body" mt={2}>
            <ReactMarkdown>{comment.body}</ReactMarkdown>
          </Box>
          <Button variant="subtle" size="xs" mt={2} onClick={() => setReplying((s) => !s)}>
            {replying ? "Cancel" : "Reply"}
          </Button>

          {replying && (
            <Stack gap="xs" mt="xs">
              <Textarea
                value={body}
                onChange={(e) => setBody(e.currentTarget.value)}
                placeholder="Write a reply… (markdown + @mentions supported)"
                autosize
                minRows={2}
              />
              <Group justify="flex-end">
                <Button
                  size="xs"
                  onClick={() => reply.mutate()}
                  loading={reply.isPending}
                  disabled={!body.trim()}
                >
                  Post reply
                </Button>
              </Group>
            </Stack>
          )}
        </div>
      </Group>

      {comment.children.map((c) => (
        <CommentNode key={c.id} comment={c} recordId={recordId} depth={depth + 1} />
      ))}
    </Box>
  );
}

export function CommentThread({ recordId }: { recordId: number }) {
  const [body, setBody] = useState("");
  const qc = useQueryClient();
  const { data: comments } = useQuery({
    queryKey: ["comments", recordId],
    queryFn: () => api.listComments(recordId),
  });

  const post = useMutation({
    mutationFn: () => api.createComment(recordId, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["comments", recordId] });
      qc.invalidateQueries({ queryKey: ["record", recordId] });
      setBody("");
    },
  });

  return (
    <Stack gap="md">
      <Stack gap="xs">
        <Textarea
          value={body}
          onChange={(e) => setBody(e.currentTarget.value)}
          placeholder="Start a discussion… (markdown + @mentions supported)"
          autosize
          minRows={3}
        />
        <Group justify="flex-end">
          <Button onClick={() => post.mutate()} loading={post.isPending} disabled={!body.trim()}>
            Post comment
          </Button>
        </Group>
      </Stack>

      {comments?.length === 0 && (
        <Text c="dimmed" ta="center" mt="md">
          No comments yet — start the discussion.
        </Text>
      )}

      <Stack gap={0}>
        {comments?.map((c) => (
          <CommentNode key={c.id} comment={c} recordId={recordId} />
        ))}
      </Stack>
    </Stack>
  );
}
