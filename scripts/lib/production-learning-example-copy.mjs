/** Exact public learning-copy correction; no account, consent, trade or service changes. */
export const LEARNING_EXAMPLE_COPY = {
  "before": "Good material shows losing examples; bad material only shows winners.",
  "after": "Check whether examples include unfavorable outcomes and explain how they were selected."
};
export const LEARNING_COPY_ENTRIES = [
  {
    "path": "/learn",
    "bytes": 16450,
    "sha": "a10c436d4efb2d79043e57a40d3e73bd26e19ec117ff9603425458b4e394ed8b",
    "kind": "html",
    "count": 2
  },
  {
    "path": "/publisher-notes/learn/index.json",
    "bytes": 3673,
    "sha": "75d5b833d808652d4fac0715a288a24baba9f37bac027ce7b308ae8ba126a273",
    "kind": "json",
    "count": 1
  }
];
export const LEARNING_COPY_TARGETS = Object.fromEntries(LEARNING_COPY_ENTRIES.map(row=>[row.path,{
 bytes:row.bytes,sha:row.sha,
 type:row.kind==='html'?/^text\/html(?:\s*;|$)/i:/^application\/json(?:\s*;|$)/i,
 edit(source){
  if(source.split(LEARNING_EXAMPLE_COPY.before).length-1!==row.count)throw new Error('Unexpected learning-example copy anchor');
  return source.split(LEARNING_EXAMPLE_COPY.before).join(LEARNING_EXAMPLE_COPY.after);
 },
}]));
