import { PostApi, RequestPost, ResponseGetter } from "../shared/interfaces";

function getTestRequestPost(body: Partial<PostApi>): RequestPost {
  return { body } as RequestPost;
}
function getTestRequestGet(body: Partial<PostApi>): any {
  return { query: body };
}
function getTestResponse(): ResponseGetter {
  return {
    send: (data: any) => console.info(data),
  } as ResponseGetter;
}

export async function testGetter(body: Partial<PostApi>, fn: any): Promise<void> {
  const req = getTestRequestGet(body);
  const res = getTestResponse();
  await fn(req, res);
}

export async function testPoster(body: Partial<PostApi>, fn: any): Promise<void> {
  const reqPost = getTestRequestPost(body);
  const res = getTestResponse();
  await fn(reqPost, res);
}
