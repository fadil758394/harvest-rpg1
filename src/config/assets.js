// Manifest aset untuk melonJS loader.preload()

export const IMAGE_ASSETS = [
  // Bangunan & Objek Kebun
  { name: "house", type: "image", src: "assets/house.png" },
  { name: "shop", type: "image", src: "assets/shop.png" },
  { name: "coop", type: "image", src: "assets/coop.png" },
  { name: "mine_gate", type: "image", src: "assets/mine_gate.png" },
  { name: "shipping_bin", type: "image", src: "assets/shipping_bin.png" },
  { name: "notice_board", type: "image", src: "assets/notice_board.png" },
  { name: "cheese_press", type: "image", src: "assets/cheese_press.png" },
  { name: "jam_maker", type: "image", src: "assets/jam_maker.png" },
  { name: "auto_cropper", type: "image", src: "assets/auto_cropper.png" },

  // Pohon musiman
  { name: "tree", type: "image", src: "assets/tree.png" },
  { name: "tree_spring", type: "image", src: "assets/tree_spring.png" },
  { name: "tree_autumn", type: "image", src: "assets/tree_autumn.png" },

  // Player (4 arah)
  { name: "player", type: "image", src: "assets/player.png" },
  { name: "player_up", type: "image", src: "assets/player_up.png" },
  { name: "player_right", type: "image", src: "assets/player_right.png" },
  { name: "player_left", type: "image", src: "assets/player_left.png" },

  // NPC & Hewan Kebun
  { name: "npc_darma", type: "image", src: "assets/npc_darma.png" },
  { name: "npc_merchant", type: "image", src: "assets/npc_merchant.png" },
  { name: "chicken", type: "image", src: "assets/chicken.png" },
  { name: "cow", type: "image", src: "assets/cow.png" },

  // Sprite tanaman matang (dari assets/items/)
  { name: "crop_turnip", type: "image", src: "assets/items/turnip.png" },
  { name: "crop_strawberry", type: "image", src: "assets/items/strawberry.png" },
  { name: "crop_corn", type: "image", src: "assets/items/corn.png" },
  { name: "crop_melon", type: "image", src: "assets/items/melon.png" },
  { name: "crop_yam", type: "image", src: "assets/items/yam.png" },
  { name: "crop_pumpkin", type: "image", src: "assets/items/pumpkin.png" },

  // Desa & Dungeon
  { name: "bakery", type: "image", src: "assets/bakery.png" },
  { name: "smithy", type: "image", src: "assets/smithy.png" },
  { name: "fountain", type: "image", src: "assets/fountain.png" },
  { name: "statue", type: "image", src: "assets/statue.png" },
  { name: "npc_sari", type: "image", src: "assets/npc_sari.png" },
  { name: "npc_bima", type: "image", src: "assets/npc_bima.png" },
  { name: "npc_lani", type: "image", src: "assets/npc_lani.png" },
  { name: "slime", type: "image", src: "assets/slime.png" },
  { name: "boss_slime", type: "image", src: "assets/boss_slime.png" },
  { name: "boss_golem", type: "image", src: "assets/boss_golem.png" },
];

export const AUDIO_ASSETS = [
  // Di melonJS, src audio adalah direktori (bukan nama file lengkap)
  { name: "bgm_farm", type: "audio", src: "assets/" },
  { name: "bgm_dungeon", type: "audio", src: "assets/" },
];

export const ALL_ASSETS = [...IMAGE_ASSETS, ...AUDIO_ASSETS];
