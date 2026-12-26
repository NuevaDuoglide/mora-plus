import { z } from 'zod';

// Use Zod's interpreter before importing modules that parse bundled data.
z.config({ jitless: true });
