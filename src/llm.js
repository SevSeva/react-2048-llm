// First time using this library but pretty cool, most is slightly revised boilerplate code
// Could have just made an API call but this is more interesting to try and also to satify requirement ticking..
const MODEL_ID = 'HuggingFaceTB/SmolLM2-360M-Instruct';

let generatorPromise = null;

export function loadLlm(onProgress) {
  if (!generatorPromise) {
    generatorPromise = (async () => {
      const { pipeline } = await import('@huggingface/transformers');
      return pipeline('text-generation', MODEL_ID, {
        progress_callback: onProgress,
        dtype: 'q4',
      });
    })().catch((err) => {
      generatorPromise = null;
      throw err;
    });
  }

  return generatorPromise;
}

// So this was breaking, apparently LLM can go into a "continue pattern" situation where they just copy over cells, so have to label them
function boardLabelling(board) {
  return board
    .map((row, r) => `Row ${r + 1}: ${row.join(', ')}`)
    .join('\n');
}

function extractLlmText(output) {
  const generated = output?.[0]?.generated_text;
  if (typeof generated === 'string') return generated;
  if (Array.isArray(generated)) {
    const last = generated[generated.length - 1];
    if (typeof last === 'string') return last;
    return last?.content ?? '';
  }
  return '';
}

const INPUT = 'You are a pro 2048 player. Given a 4x4 board, reply with exactly one word chosen from: UP, DOWN, LEFT, RIGHT. Nothing else.';

export async function llmSuggetion(board) {
  const generator = await loadLlm();
  const messages = [
    { role: 'system', content: INPUT },
    {
      role: 'user',
      content: `Board (0 = empty cell):\n${boardLabelling(board)}\n\nAnswer with only one word: UP, DOWN, LEFT, or RIGHT.`,
    },
  ];
  const out = await generator(messages, {
    max_new_tokens: 4,
    do_sample: true,
    temperature: 0.3,
    top_k: 20,
  });
  const raw = extractLlmText(out).trim();
  const match = raw.toUpperCase().match(/UP|DOWN|LEFT|RIGHT/);
  
  return { direction: match ? match[0].toLowerCase() : null, raw };
}
