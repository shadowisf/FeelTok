import {
  checkCredentials,
  clearSessionCookie,
  createSessionCookie,
} from "@/utils/adminSession";

// sign in with the service account's client email and private key id
export async function POST(req: Request) {
  try {
    // get body from request
    const body = await req.json();

    if (!checkCredentials(body.clientEmail, body.privateKeyID)) {
      return new Response(JSON.stringify({ message: "Sign in failed" }), {
        status: 401,
      });
    }

    return new Response(JSON.stringify({ message: "Signed in" }), {
      status: 200,
      headers: { "Set-Cookie": createSessionCookie(req) },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ message: "Sign in failed", error: error }),
      {
        status: 500,
      }
    );
  }
}

// sign out
export async function DELETE(req: Request) {
  return new Response(JSON.stringify({ message: "Signed out" }), {
    status: 200,
    headers: { "Set-Cookie": clearSessionCookie(req) },
  });
}
