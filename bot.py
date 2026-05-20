import asyncio
import io
import os
import zipfile
from pathlib import Path

import discord
from discord.ext import commands
from dotenv import load_dotenv
from PIL import Image
from rembg import remove

load_dotenv()

SUPPORTED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}
MAX_FILE_SIZE_MB = 20
MAX_IMAGES_PER_ZIP = 20

intents = discord.Intents.default()
intents.message_content = True
bot = commands.Bot(command_prefix="!", intents=intents)


def process_image(image_bytes: bytes) -> bytes:
    result = remove(image_bytes)
    # rembgはPNG bytesを返すのでそのまま使用
    return result


async def process_and_send(ctx: commands.Context, filename: str, image_bytes: bytes) -> bool:
    stem = Path(filename).stem
    output_name = f"{stem}_nobg.png"

    try:
        result_bytes = await asyncio.to_thread(process_image, image_bytes)
        file = discord.File(io.BytesIO(result_bytes), filename=output_name)
        await ctx.reply(f"`{output_name}`", file=file)
        return True
    except Exception as e:
        await ctx.reply(f"`{filename}` の処理に失敗しました: {e}")
        return False


@bot.event
async def on_ready():
    print(f"Logged in as {bot.user} (ID: {bot.user.id})")


@bot.event
async def on_message(message: discord.Message):
    if message.author.bot:
        return

    if not message.attachments:
        await bot.process_commands(message)
        return

    for attachment in message.attachments:
        size_mb = attachment.size / (1024 * 1024)
        if size_mb > MAX_FILE_SIZE_MB:
            await message.reply(f"`{attachment.filename}` はサイズが大きすぎます（上限 {MAX_FILE_SIZE_MB}MB）。")
            continue

        file_ext = Path(attachment.filename).suffix.lower()

        if file_ext in SUPPORTED_EXTENSIONS:
            status = await message.reply("背景を除去中... しばらくお待ちください")
            image_bytes = await attachment.read()
            success = await process_and_send(message, attachment.filename, image_bytes)
            await status.delete()

        elif file_ext == ".zip":
            status = await message.reply("ZIPを展開して処理中... しばらくお待ちください")
            zip_bytes = await attachment.read()

            try:
                with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
                    image_entries = [
                        name for name in zf.namelist()
                        if Path(name).suffix.lower() in SUPPORTED_EXTENSIONS
                        and not name.startswith("__MACOSX")
                    ]

                    if not image_entries:
                        await message.reply("ZIPの中に対応画像が見つかりませんでした。")
                        await status.delete()
                        continue

                    if len(image_entries) > MAX_IMAGES_PER_ZIP:
                        await message.reply(
                            f"ZIPに含まれる画像が多すぎます（上限 {MAX_IMAGES_PER_ZIP}枚、検出 {len(image_entries)}枚）。"
                        )
                        await status.delete()
                        continue

                    await message.reply(f"{len(image_entries)}枚の画像を処理します。")

                    for name in image_entries:
                        img_bytes = zf.read(name)
                        base_filename = Path(name).name
                        await process_and_send(message, base_filename, img_bytes)

            except zipfile.BadZipFile:
                await message.reply("ZIPファイルが壊れているか、正しい形式ではありません。")

            await status.delete()

        else:
            await message.reply(
                f"`{attachment.filename}` は対応していない形式です。\n"
                f"対応形式: {', '.join(SUPPORTED_EXTENSIONS)} / .zip"
            )

    await bot.process_commands(message)


def main():
    token = os.getenv("DISCORD_TOKEN")
    if not token:
        raise RuntimeError(".env に DISCORD_TOKEN が設定されていません")
    bot.run(token)


if __name__ == "__main__":
    main()
