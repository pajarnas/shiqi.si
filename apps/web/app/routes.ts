import { type RouteConfig, index, layout, prefix, route } from '@react-router/dev/routes';

export default [
  layout('routes/site.tsx', [
    index('routes/home.tsx'),
    ...prefix('play', [
      index('routes/play/index.tsx'),
      route('wallpaper', 'routes/play/wallpaper.tsx'),
      route('doodle', 'routes/play/doodle.tsx'),
      route('pad', 'routes/play/pad.tsx'),
    ]),
    ...prefix('tools', [
      index('routes/tools/index.tsx'),
      route('time', 'routes/tools/time.tsx'),
      route('color', 'routes/tools/color.tsx'),
      route('encode', 'routes/tools/encode.tsx'),
      route('uuid', 'routes/tools/uuid.tsx'),
      route('json', 'routes/tools/json.tsx'),
      route('ocr', 'routes/tools/ocr.tsx'),
    ]),
    ...prefix('notes', [
      index('routes/notes/index.tsx'),
      route(':folder', 'routes/notes/folder.tsx'),
      route(':folder/:slug', 'routes/notes/note.tsx'),
      route(':folder/:sub/:slug', 'routes/notes/note.tsx', { id: 'notes-subfolder-note' }),
    ]),
    route('kafka', 'routes/kafka.tsx'),
    route('rabbitmq', 'routes/rabbitmq.tsx'),
    route('kafka/build', 'routes/kafka/build.tsx'),
    route('kafka/build/:chapter', 'routes/kafka/chapter.tsx'),
    route('ui', 'routes/ui.tsx'),
    route('siam', 'routes/siam.tsx'),
    route('admin/visits', 'routes/admin/visits.tsx'),
    ...prefix('visa', [index('routes/visa/home.tsx'), route(':id', 'routes/visa/person.tsx')]),
    ...prefix('chat/visa', [
      index('routes/visa/chat-index.tsx'),
      route(':id', 'routes/visa/chat.tsx'),
    ]),
    ...prefix('admin/visa', [
      index('routes/visa/admin-index.tsx'),
      route('case/:caseId', 'routes/visa/admin-case.tsx'),
      route('applicant/:id', 'routes/visa/admin-sheet.tsx'),
    ]),
    route('*', 'routes/not-found.tsx'),
  ]),
  ...prefix('api', [
    route('health', 'routes/api/health.ts'),
    route('locale', 'routes/api/locale.ts'),
    route('visitors/countries', 'routes/api/visitors.ts'),
    route('admin/visits', 'routes/api/admin/visits.ts'),
    ...prefix('kafka', [
      route('snapshot', 'routes/api/kafka/snapshot.ts'),
      route('records', 'routes/api/kafka/records.ts'),
      route('topics', 'routes/api/kafka/topics.ts'),
      route('topics/:name', 'routes/api/kafka/topic.ts'),
      route('produce', 'routes/api/kafka/produce.ts'),
    ]),
    ...prefix('rabbitmq', [route('snapshot', 'routes/api/rabbitmq/snapshot.ts')]),
  ]),
  route('sitemap.xml', 'routes/sitemap.ts'),
  route('robots.txt', 'routes/robots.ts'),
] satisfies RouteConfig;
