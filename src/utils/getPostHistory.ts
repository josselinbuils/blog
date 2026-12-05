import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime.js';
import childProcess from 'node:child_process';
import path from 'node:path';

dayjs.extend(relativeTime);

export function getPostHistory(filename: string): {
  commitDate: string;
  commitHash: string;
  commitSubject: string;
}[] {
  try {
    return childProcess
      .execFileSync('git', [
        'log',
        '--follow',
        '--no-merges',
        '--name-only',
        '--format=%H %at %s',
        '-p',
        path.join(process.cwd(), 'src/posts', filename),
      ])
      .toString()
      .trim()
      .split('\n')
      .filter(
        (line) => /^[a-z0-9]{40} \d+/.test(line) && line.includes('#post'),
      )
      .map((line) => {
        const [commitHash = '', timestamp = '', ...subject] = line.split(' ');
        return {
          commitDate: dayjs(Number(timestamp) * 1000).format('MMM D, YYYY'),
          commitHash,
          commitSubject: subject.join(' ').split(' #post')[0] ?? '',
        };
      });
  } catch (error) {
    console.error(error);
    return [];
  }
}
