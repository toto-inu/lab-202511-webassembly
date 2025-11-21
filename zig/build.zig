const std = @import("std");

pub fn build(b: *std.Build) void {
    // WebAssemblyターゲットを設定
    const target = b.resolveTargetQuery(.{
        .cpu_arch = .wasm32,
        .os_tag = .freestanding,
    });

    const optimize = b.standardOptimizeOption(.{});

    // WebAssemblyライブラリを作成
    const lib = b.addExecutable(.{
        .name = "particles",
        .root_module = b.createModule(.{
            .root_source_file = b.path("src/root.zig"),
            .target = target,
            .optimize = optimize,
        }),
    });

    // WebAssembly固有の設定
    lib.entry = .disabled; // エントリーポイント不要
    lib.rdynamic = true; // すべてのエクスポートシンボルを保持

    // ビルド成果物をインストール
    b.installArtifact(lib);
}
