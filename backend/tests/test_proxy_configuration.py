from pathlib import Path


def test_render_python_deployment_ignores_forwarded_headers_at_uvicorn_boundary() -> None:
    render_yaml = (Path(__file__).resolve().parents[2] / "render.yaml").read_text(encoding="utf-8")
    assert "runtime: python" in render_yaml
    assert "runtime: docker" not in render_yaml
    assert "--no-proxy-headers" in render_yaml
    assert "--forwarded-allow-ips" not in render_yaml
