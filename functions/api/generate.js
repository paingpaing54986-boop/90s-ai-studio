
export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();

    const {
      prompt,
      imageUrl,
      duration = 5,
      aspectRatio = "9:16"
    } = body;

    if (!prompt || typeof prompt !== "string") {
      return Response.json(
        { error: "Please enter a video prompt." },
        { status: 400 }
      );
    }

    if (!env.VIDEO_API_URL || !env.VIDEO_API_KEY) {
      return Response.json(
        { error: "AI Video API is not configured yet." },
        { status: 503 }
      );
    }

    const apiResponse = await fetch(env.VIDEO_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${env.VIDEO_API_KEY}`
      },
      body: JSON.stringify({
        prompt,
        image_url: imageUrl || undefined,
        duration,
        aspect_ratio: aspectRatio
      })
    });

    const result = await apiResponse.json();

    if (!apiResponse.ok) {
      return Response.json(
        { error: "Video provider error", details: result },
        { status: apiResponse.status }
      );
    }

    return Response.json({
      success: true,
      job: result
    });

  } catch (error) {
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
