// MC Porter Enhanced — Offline Mapping Engine v5
// Includes: confidence scoring, mixin engine, validation pass, multi-pass support

const VERSIONS = [
  '1.8','1.8.9',
  '1.9','1.9.4',
  '1.10','1.10.2',
  '1.11','1.11.2',
  '1.12','1.12.2',
  '1.13','1.13.2',
  '1.14','1.14.4',
  '1.15','1.15.2',
  '1.16','1.16.1','1.16.2','1.16.3','1.16.4','1.16.5',
  '1.17','1.17.1',
  '1.18','1.18.1','1.18.2',
  '1.19','1.19.1','1.19.2','1.19.3','1.19.4',
  '1.20','1.20.1','1.20.2','1.20.3','1.20.4','1.20.5','1.20.6',
  '1.21','1.21.1','1.21.2','1.21.3','1.21.4','1.21.5','1.21.6','1.21.7','1.21.8',
  '1.21.9','1.21.10','1.21.11',
  '26.1','26.1.1','26.1.2','26.2'
]

// ── Migration Steps ────────────────────────────────────────────────────────────
const MIGRATION_STEPS = [

  // ── 1.12.x → 1.13 ──────────────────────────────────────────────────────────
  {
    from: ['1.12','1.12.2'], to: ['1.13','1.13.2'],
    rules: [
      { pat: /net\.minecraft\.init\.Blocks\./g,               rep: 'net.minecraft.block.Blocks.',                   note: 'init.Blocks → block.Blocks' },
      { pat: /net\.minecraft\.init\.Items\./g,                rep: 'net.minecraft.item.Items.',                     note: 'init.Items → item.Items' },
      { pat: /IBlockState\b/g,                               rep: 'BlockState',                                    note: 'IBlockState → BlockState' },
      { pat: /IBlockAccess\b/g,                              rep: 'IBlockReader',                                  note: 'IBlockAccess → IBlockReader' },
      { pat: /ResourceLocation\("minecraft",\s*"([^"]+)"\)/g, rep: 'new ResourceLocation("$1")',                  note: 'Simplify minecraft namespace' },
      { pat: /\.setUnlocalizedName\(/g,                      rep: '.setTranslationKey(',                           note: 'setUnlocalizedName → setTranslationKey' },
      { pat: /\.getUnlocalizedName\(/g,                      rep: '.getTranslationKey(',                           note: 'getUnlocalizedName → getTranslationKey' },
      { pat: /\.getMetaFromState\(/g,                        rep: '/* 1.13: metadata removed */.getMetaFromState(', note: 'Metadata system removed in 1.13' },
      { pat: /int meta\b/g,                                  rep: '/* meta removed */ int meta',                   note: 'Block metadata removed — use block states' },
    ]
  },

  // ── 1.13-1.15 → 1.16 ────────────────────────────────────────────────────────
  {
    from: ['1.13','1.13.2','1.14','1.14.4','1.15','1.15.2'], to: ['1.16','1.16.1','1.16.2','1.16.3','1.16.4','1.16.5'],
    rules: [
      { pat: /GlStateManager\.color4f\(/g,                   rep: 'RenderSystem.setShaderColor(',                  note: 'GlStateManager.color4f → RenderSystem.setShaderColor' },
      { pat: /GlStateManager\.enableAlphaTest\(\)/g,         rep: '/* enableAlphaTest removed */',                 note: 'Alpha test removed in 1.16' },
      { pat: /GlStateManager\.disableAlphaTest\(\)/g,        rep: '/* disableAlphaTest removed */',                note: 'Alpha test removed in 1.16' },
      { pat: /GlStateManager\.enableBlend\(\)/g,             rep: 'RenderSystem.enableBlend()',                    note: 'GlStateManager → RenderSystem' },
      { pat: /GlStateManager\.disableBlend\(\)/g,            rep: 'RenderSystem.disableBlend()',                   note: 'GlStateManager → RenderSystem' },
      { pat: /GlStateManager\.enableDepthTest\(\)/g,         rep: 'RenderSystem.enableDepthTest()',                note: 'GlStateManager → RenderSystem' },
      { pat: /GlStateManager\.disableDepthTest\(\)/g,        rep: 'RenderSystem.disableDepthTest()',               note: 'GlStateManager → RenderSystem' },
      { pat: /EntityPlayer\b/g,                              rep: 'PlayerEntity',                                  note: 'EntityPlayer → PlayerEntity' },
      { pat: /EntityPlayerSP\b/g,                            rep: 'ClientPlayerEntity',                            note: 'EntityPlayerSP → ClientPlayerEntity' },
      { pat: /EntityLivingBase\b/g,                          rep: 'LivingEntity',                                  note: 'EntityLivingBase → LivingEntity' },
      { pat: /EntityItem\b/g,                                rep: 'ItemEntity',                                    note: 'EntityItem → ItemEntity' },
      { pat: /Minecraft\.getMinecraft\(\)/g,                 rep: 'Minecraft.getInstance()',                       note: 'getMinecraft() → getInstance()' },
      { pat: /mc\.thePlayer\b/g,                             rep: 'mc.player',                                     note: 'thePlayer → player' },
      { pat: /mc\.theWorld\b/g,                              rep: 'mc.level',                                      note: 'theWorld → level' },
    ]
  },

  // ── 1.16.x → 1.17 ────────────────────────────────────────────────────────────
  {
    from: ['1.16','1.16.1','1.16.2','1.16.3','1.16.4','1.16.5'], to: ['1.17','1.17.1'],
    rules: [
      { pat: /MatrixStack\b/g,                               rep: 'PoseStack',                                     note: 'MatrixStack → PoseStack' },
      { pat: /IRenderTypeBuffer\b/g,                         rep: 'MultiBufferSource',                             note: 'IRenderTypeBuffer → MultiBufferSource' },
      { pat: /IVertexBuilder\b/g,                            rep: 'VertexConsumer',                                note: 'IVertexBuilder → VertexConsumer' },
      { pat: /BlockRayTraceResult\b/g,                       rep: 'BlockHitResult',                                note: 'BlockRayTraceResult → BlockHitResult' },
      { pat: /EntityRayTraceResult\b/g,                      rep: 'EntityHitResult',                               note: 'EntityRayTraceResult → EntityHitResult' },
      { pat: /RayTraceResult\b/g,                            rep: 'HitResult',                                     note: 'RayTraceResult → HitResult' },
      { pat: /MainWindow\b/g,                                rep: 'Window',                                        note: 'MainWindow → Window' },
      { pat: /net\.minecraft\.client\.MainWindow/g,          rep: 'net.minecraft.client.Window',                   note: 'Package update' },
      { pat: /\.getLookVec\(\)/g,                            rep: '.getLookAngle()',                                note: 'getLookVec → getLookAngle' },
      { pat: /\.getMotion\(\)/g,                             rep: '.getDeltaMovement()',                            note: 'getMotion → getDeltaMovement' },
      { pat: /\.setMotion\(/g,                               rep: '.setDeltaMovement(',                             note: 'setMotion → setDeltaMovement' },
      { pat: /net\.minecraft\.util\.math\.vector\./g,        rep: 'com.mojang.math.',                              note: 'Vector math moved to mojang' },
      { pat: /import net\.minecraft\.util\.math\.vector/g,   rep: 'import com.mojang.math',                        note: 'Vector import update' },
      { pat: /PlayerEntity\b/g,                              rep: 'Player',                                        note: 'PlayerEntity → Player (1.17 renames)' },
      { pat: /ClientPlayerEntity\b/g,                        rep: 'LocalPlayer',                                   note: 'ClientPlayerEntity → LocalPlayer' },
      { pat: /AbstractClientPlayerEntity\b/g,                rep: 'AbstractClientPlayer',                          note: '1.17 rename' },
      { pat: /ServerPlayerEntity\b/g,                        rep: 'ServerPlayer',                                  note: '1.17 rename' },
      { pat: /\.world\b(?=[\s;,.\)])/g,                      rep: '.level',                                        note: '.world field → .level' },
      { pat: /Minecraft\.getInstance\(\)\.world/g,           rep: 'Minecraft.getInstance().level',                 note: '.world → .level' },
      { pat: /world\.rayTraceBlocks\b/g,                     rep: 'level.clip',                                    note: 'rayTraceBlocks → clip' },
      { pat: /AbstractGui\.fill\(/g,                         rep: 'Screen.fill(',                                  note: 'AbstractGui.fill → Screen.fill in 1.17' },
      { pat: /DrawableHelper\.fill\(/g,                      rep: 'DrawableHelper.fill(',                          note: 'OK in 1.17' },
    ]
  },

  // ── 1.17.x → 1.18 ─────────────────────────────────────────────────────────────
  {
    from: ['1.17','1.17.1'], to: ['1.18','1.18.1','1.18.2'],
    rules: [
      { pat: /net\.minecraft\.block\./g,                     rep: 'net.minecraft.world.level.block.',              note: 'block package moved under world.level' },
      { pat: /net\.minecraft\.item\./g,                      rep: 'net.minecraft.world.item.',                     note: 'item package moved under world' },
      { pat: /net\.minecraft\.entity\./g,                    rep: 'net.minecraft.world.entity.',                   note: 'entity package moved under world' },
      { pat: /net\.minecraft\.fluid\./g,                     rep: 'net.minecraft.world.level.material.',           note: 'fluid → world.level.material' },
      { pat: /net\.minecraft\.util\.SoundEvents/g,           rep: 'net.minecraft.sounds.SoundEvents',             note: 'SoundEvents moved' },
      { pat: /net\.minecraft\.util\.SoundCategory/g,         rep: 'net.minecraft.sounds.SoundSource',             note: 'SoundCategory → SoundSource' },
      { pat: /SoundCategory\b/g,                             rep: 'SoundSource',                                   note: 'SoundCategory → SoundSource' },
      { pat: /net\.minecraft\.util\.text\./g,                rep: 'net.minecraft.network.chat.',                   note: 'text moved to network.chat' },
      { pat: /ITextComponent\b/g,                            rep: 'Component',                                     note: 'ITextComponent → Component' },
      { pat: /StringTextComponent\b/g,                       rep: 'TextComponent',                                 note: 'StringTextComponent → TextComponent' },
      { pat: /TranslationTextComponent\b/g,                  rep: 'TranslatableComponent',                         note: 'TranslationTextComponent → TranslatableComponent' },
      { pat: /new StringTextComponent\(/g,                   rep: 'Component.literal(',                            note: 'Use Component.literal factory' },
      { pat: /new TranslationTextComponent\(/g,              rep: 'Component.translatable(',                       note: 'Use Component.translatable factory' },
      { pat: /Chunk\b(?!\s*\.class)/g,                       rep: 'LevelChunk',                                    note: 'Chunk → LevelChunk' },
      { pat: /ServerWorld\b/g,                               rep: 'ServerLevel',                                   note: 'ServerWorld → ServerLevel' },
      { pat: /ClientWorld\b/g,                               rep: 'ClientLevel',                                   note: 'ClientWorld → ClientLevel' },
      { pat: /net\.minecraft\.server\.MinecraftServer/g,     rep: 'net.minecraft.server.MinecraftServer',          note: 'OK' },
      { pat: /WorldSavedData\b/g,                            rep: 'SavedData',                                     note: 'WorldSavedData → SavedData' },
    ]
  },

  // ── 1.18.x → 1.19 ──────────────────────────────────────────────────────────────
  {
    from: ['1.18','1.18.1','1.18.2'], to: ['1.19','1.19.1','1.19.2','1.19.3','1.19.4'],
    rules: [
      { pat: /player\.sendMessage\(\s*new /g,                rep: 'player.sendSystemMessage(new ',                 note: 'sendMessage → sendSystemMessage in 1.19' },
      { pat: /\.sendMessage\(Component/g,                    rep: '.sendSystemMessage(Component',                  note: 'sendMessage → sendSystemMessage' },
      { pat: /\.sendChatMessage\(/g,                         rep: '.connection.sendChat(',                         note: '1.19 chat signing — use connection.sendChat' },
      { pat: /new GameProfile\(null,/g,                      rep: 'new GameProfile(UUID.randomUUID(),',            note: 'null UUID forbidden in 1.19' },
      { pat: /ClientPlayNetHandler\b/g,                      rep: 'ClientPacketListener',                          note: 'ClientPlayNetHandler → ClientPacketListener' },
      { pat: /ServerPlayNetHandler\b/g,                      rep: 'ServerGamePacketListenerImpl',                  note: 'ServerPlayNetHandler → ServerGamePacketListenerImpl' },
      { pat: /IFogData\b/g,                                  rep: 'FogData',                                       note: 'IFogData → FogData' },
      { pat: /ICamera\b/g,                                   rep: 'Camera',                                        note: 'ICamera → Camera (Forge)' },
    ]
  },

  // ── 1.19.x → 1.20 ──────────────────────────────────────────────────────────────
  {
    from: ['1.19','1.19.1','1.19.2','1.19.3','1.19.4'], to: ['1.20','1.20.1','1.20.2','1.20.3','1.20.4'],
    rules: [
      { pat: /AbstractGui\.fill\(/g,                         rep: 'GuiComponent.fill(',                            note: 'AbstractGui → GuiComponent' },
      { pat: /AbstractGui\.drawString\(/g,                   rep: 'guiGraphics.drawString(',                       note: 'Use GuiGraphics in 1.20' },
      { pat: /drawString\(fontRenderer,/g,                   rep: 'guiGraphics.drawString(font,',                  note: 'GuiGraphics API' },
      { pat: /void render\(int mouseX/g,                     rep: 'void render(GuiGraphics guiGraphics, int mouseX', note: '1.20 Screen.render signature' },
      { pat: /RenderSystem\.color4f\(/g,                     rep: 'RenderSystem.setShaderColor(',                  note: 'color4f → setShaderColor' },
      { pat: /net\.minecraft\.client\.gui\.screen\.Screen/g, rep: 'net.minecraft.client.gui.screens.Screen',      note: 'screen → screens package' },
      { pat: /import net\.minecraft\.client\.gui\.screen\b/g, rep: 'import net.minecraft.client.gui.screens',     note: 'screen → screens package' },
      { pat: /Font\.TextStyle\b/g,                           rep: 'Style',                                         note: 'Font.TextStyle → Style in 1.20' },
      { pat: /GuiLighting\b/g,                               rep: 'Lighting',                                      note: 'GuiLighting → Lighting' },
    ]
  },

  // ── 1.20.4 → 1.20.5/1.20.6 (DataComponent system) ──────────────────────────
  {
    from: ['1.20','1.20.1','1.20.2','1.20.3','1.20.4'], to: ['1.20.5','1.20.6'],
    rules: [
      { pat: /Registry\.BLOCK_REGISTRY/g,                    rep: 'Registries.BLOCK',                             note: 'Registry.X_REGISTRY → Registries.X' },
      { pat: /Registry\.ITEM_REGISTRY/g,                     rep: 'Registries.ITEM',                              note: 'Registry constants moved' },
      { pat: /Registry\.ENTITY_TYPE_REGISTRY/g,             rep: 'Registries.ENTITY_TYPE',                       note: 'Registry constants moved' },
      { pat: /Registry\.SOUND_EVENT_REGISTRY/g,             rep: 'Registries.SOUND_EVENT',                       note: 'Registry constants moved' },
      { pat: /Registry\.BIOME_REGISTRY/g,                   rep: 'Registries.BIOME',                             note: 'Registry constants moved' },
      { pat: /BuiltinRegistries\./g,                         rep: 'BuiltInRegistries.',                           note: 'BuiltinRegistries → BuiltInRegistries' },
      { pat: /\.getTag\(\)/g,                                rep: '.getComponents()',                              note: '1.20.5 NBT → DataComponent system' },
      { pat: /\.setTag\(/g,                                  rep: '.set(DataComponents.',                          note: 'setTag → component.set' },
      { pat: /\.hasTag\(\)/g,                                rep: '.has(DataComponents.',                          note: 'hasTag → has(component)' },
      { pat: /CompoundTag nbt = stack\.getTag/g,             rep: '// use stack.get(DataComponents.CUSTOM_DATA)',  note: 'NBT items now use DataComponents' },
      { pat: /AttributeModifier\.Operation\.ADDITION\b/g,   rep: 'AttributeModifier.Operation.ADD_VALUE',        note: 'ADDITION → ADD_VALUE' },
      { pat: /AttributeModifier\.Operation\.MULTIPLY_BASE\b/g, rep: 'AttributeModifier.Operation.ADD_MULTIPLIED_BASE', note: 'rename' },
      { pat: /AttributeModifier\.Operation\.MULTIPLY_TOTAL\b/g, rep: 'AttributeModifier.Operation.ADD_MULTIPLIED_TOTAL', note: 'rename' },
      { pat: /FoodComponent\b/g,                             rep: 'FoodProperties',                               note: 'FoodComponent → FoodProperties' },
      { pat: /Item\.Settings\b/g,                            rep: 'Item.Properties',                              note: 'Item.Settings → Item.Properties (MojMap)' },
    ]
  },

  // ── 1.20.6 → 1.21 ───────────────────────────────────────────────────────────────
  {
    from: ['1.20.5','1.20.6'], to: ['1.21','1.21.1'],
    rules: [
      { pat: /RegistryKey\.of\(Registry\./g,                 rep: 'RegistryKey.of(RegistryKeys.',                  note: 'Registry → RegistryKeys for key factories (Yarn)' },
      { pat: /net\.minecraft\.registry\.Registry\./g,        rep: 'net.minecraft.registry.RegistryKeys.',          note: 'Yarn: Registry constants → RegistryKeys' },
      { pat: /LootTableId\b/g,                               rep: 'RegistryKey<LootTable>',                        note: 'LootTableId → RegistryKey<LootTable>' },
      { pat: /new Identifier\(/g,                            rep: 'Identifier.of(',                                note: 'new Identifier(...) → Identifier.of(...) in Yarn 1.21' },
      { pat: /new ResourceLocation\(/g,                      rep: 'ResourceLocation.fromNamespaceAndPath(',        note: 'new ResourceLocation → factory method in MojMap 1.21' },
      { pat: /TriState\b/g,                                  rep: 'TriState',                                      note: 'TriState enum changed — check values' },
    ]
  },

  // ── 1.21.1 → 1.21.4 ──────────────────────────────────────────────────────────
  {
    from: ['1.21','1.21.1','1.21.2','1.21.3'], to: ['1.21.4'],
    rules: [
      { pat: /EntityDimensions\.fixed\(/g,                   rep: 'EntityDimensions.scalable(',                   note: 'fixed → scalable for most entity sizes' },
      { pat: /FoodComponent\.Builder\b/g,                    rep: 'FoodProperties.Builder',                       note: 'Builder rename' },
      { pat: /net\.minecraft\.component\.type\.FoodComponent/g, rep: 'net.minecraft.world.food.FoodProperties',   note: 'Package moved' },
      { pat: /PotionContents\b/g,                            rep: 'PotionContents',                               note: 'Potion system refactored — check constructor args' },
      { pat: /StatusEffectInstance\b/g,                      rep: 'MobEffectInstance',                            note: 'StatusEffectInstance → MobEffectInstance (MojMap)' },
      { pat: /StatusEffect\b/g,                              rep: 'MobEffect',                                    note: 'StatusEffect → MobEffect (MojMap)' },
    ]
  },

  // ── 1.21.4 → 1.21.5+ (Shader refactor) ───────────────────────────────────────
  {
    from: ['1.21.4'], to: ['1.21.5','1.21.6','1.21.7','1.21.8'],
    rules: [
      { pat: /GameRenderer\.getPositionColorProgram\(\)/g,   rep: 'CoreShaders.POSITION_COLOR',                   note: 'getXProgram() → CoreShaders constants (1.21.5+)' },
      { pat: /GameRenderer\.getPositionTexProgram\(\)/g,     rep: 'CoreShaders.POSITION_TEX',                     note: 'getXProgram() → CoreShaders.POSITION_TEX' },
      { pat: /GameRenderer\.getPositionProgram\(\)/g,        rep: 'CoreShaders.POSITION',                         note: 'getXProgram() → CoreShaders.POSITION' },
      { pat: /GameRenderer\.getPositionColorTexProgram\(\)/g, rep: 'CoreShaders.POSITION_COLOR_TEX',              note: 'Shader accessor rename' },
      { pat: /GameRenderer\.getRenderTypeSolidProgram\(\)/g, rep: 'CoreShaders.RENDERTYPE_SOLID',                 note: 'Shader accessor rename' },
      { pat: /RenderSystem\.setShader\(GameRenderer::get(\w+)Program\)/g, rep: 'RenderSystem.setShader(CoreShaders.$1)', note: 'setShader style changed' },
      { pat: /tessellator\.draw\(\)/g,                       rep: 'BufferRenderer.drawWithGlobalProgram(tessellator.end())', note: 'draw() → drawWithGlobalProgram(end())' },
      { pat: /client\.player\.sendChatMessage\(/g,           rep: 'client.player.networkHandler.sendChatMessage(', note: 'sendChatMessage path changed' },
    ]
  },

  // ── 1.21.5 → 1.21.8 (registry/fluid) ──────────────────────────────────────────
  {
    from: ['1.21.5','1.21.6','1.21.7'], to: ['1.21.8'],
    rules: [
      { pat: /FluidRenderHandler\b/g,                        rep: 'FluidRenderHandler',                           note: 'FluidRenderHandler API updated in 1.21.8 — check params' },
      { pat: /FabricModelPredicateProviderRegistry\b/g,      rep: 'ModelPredicateProviderRegistry',               note: 'Fabric prefix dropped in 1.21.8' },
      { pat: /ModelPredicateProviderRegistry\.register\(/g,  rep: 'ModelPredicateProviderRegistry.register(',     note: 'OK' },
    ]
  },

  // ── 1.21.8 → 1.21.9-1.21.11 (pre-unobfuscation cleanup) ────────────────────
  {
    from: ['1.21.8'], to: ['1.21.9','1.21.10','1.21.11'],
    rules: [
      { pat: /loom\.mappings\s*=\s*['"][^'"]*yarn[^'"]*['"]/g, rep: "loom.mappings = 'net.fabricmc:yarn:VERSION+build.LATEST:v2'", note: 'Update Yarn mappings — check fabricmc.net for latest' },
    ]
  },

  // ── 1.21.9-1.21.11 → 26.1/26.2 (unobfuscation + Java 25 + year versioning) ──
  {
    from: ['1.21.8','1.21.9','1.21.10','1.21.11'], to: ['26.1','26.1.1','26.1.2','26.2'],
    rules: [
      { pat: /remapJar/g,                                    rep: 'jar',                                          note: '26.1: remapJar removed — no obfuscation' },
      { pat: /JavaVersion\.VERSION_21/g,                     rep: 'JavaVersion.VERSION_25',                       note: '26.1 requires Java 25' },
      { pat: /jvmTarget\s*=\s*['"]21['"]/g,                 rep: "jvmTarget = '25'",                             note: '26.1 Kotlin jvmTarget' },
      { pat: /sourceCompatibility\s*=\s*21/g,               rep: 'sourceCompatibility = 25',                     note: 'Java 25 source compat' },
      { pat: /targetCompatibility\s*=\s*21/g,               rep: 'targetCompatibility = 25',                     note: 'Java 25 target compat' },
      { pat: /ItemGroupEvents\b/g,                           rep: 'CreativeModeTabEvents',                        note: '26.1 Fabric API rename' },
      { pat: /net\.fabricmc\.fabric\.api\.itemgroup\.v1\./g, rep: 'net.fabricmc.fabric.api.creativemodetab.v1.', note: 'Package rename' },
      { pat: /new ResourceLocation\(/g,                      rep: 'new Identifier(',                              note: '26.1: ResourceLocation → Identifier' },
      { pat: /ResourceLocation\.fromNamespaceAndPath\(/g,    rep: 'Identifier.of(',                               note: 'Factory rename' },
      { pat: /\bResourceLocation\b/g,                        rep: 'Identifier',                                   note: '26.1: ResourceLocation → Identifier everywhere' },
      { pat: /import net\.minecraft\.resources\.ResourceLocation/g, rep: 'import net.minecraft.resources.Identifier', note: 'Import update' },
      { pat: /accessWidener\s+v2\s+named/g,                  rep: 'accessWidener v2 official',                   note: '26.1 AW header: named → official' },
      { pat: /new ItemStack\(([^,)]+)\)(?!\s*\/\*)/g,        rep: '/* PORT: check ItemStackTemplate */ new ItemStack($1)', note: '26.1: ItemStack — check ItemStackTemplate' },
    ]
  },
]

// ── Mixin Engine ───────────────────────────────────────────────────────────────
// Maps mixin target class names across versions
const MIXIN_CLASS_RENAMES = {
  // 1.16 → 1.17
  'PlayerEntity': 'Player',
  'ClientPlayerEntity': 'LocalPlayer',
  'ServerPlayerEntity': 'ServerPlayer',
  'AbstractClientPlayerEntity': 'AbstractClientPlayer',
  'LivingEntity': 'LivingEntity', // no rename
  // 1.17 → 1.18
  'ServerWorld': 'ServerLevel',
  'ClientWorld': 'ClientLevel',
  // general
  'EntityPlayer': 'Player',
  'EntityPlayerSP': 'LocalPlayer',
  'Chunk': 'LevelChunk',
}

function applyMixinEngine(code, src, tgt) {
  const changes = []
  let result = code

  // Detect if this is a mixin file
  if (!/@Mixin\s*\(/.test(code)) return { code, changes }

  // Rename @Mixin target classes
  for (const [old, neo] of Object.entries(MIXIN_CLASS_RENAMES)) {
    const pat = new RegExp(`@Mixin\\s*\\(\\s*(value\\s*=\\s*)?${old}\\.class`, 'g')
    const before = result
    result = result.replace(pat, m => {
      const replaced = m.replace(old, neo)
      return replaced
    })
    if (result !== before) changes.push({ note: `Mixin target: ${old} → ${neo}` })
  }

  // @Shadow field/method — warn about renames
  const shadowMatches = result.match(/@Shadow[^;{]*/g) || []
  if (shadowMatches.length > 0) {
    changes.push({ note: `${shadowMatches.length} @Shadow member(s) detected — verify accessor names against new version`, severity: 'warn' })
  }

  // @Inject with method string — warn
  const injectMatches = result.match(/@Inject\([^)]*method\s*=\s*"([^"]+)"/g) || []
  for (const m of injectMatches) {
    const method = m.match(/method\s*=\s*"([^"]+)"/)?.[1]
    if (method) changes.push({ note: `@Inject target "${method}" — verify method still exists in ${tgt}`, severity: 'warn' })
  }

  return { code: result, changes }
}

// ── Validation Engine ──────────────────────────────────────────────────────────
// Checks ported code for remaining issues
const VALIDATION_RULES = [
  { pat: /GlStateManager\.\w+\(/g,        msg: 'Remaining GlStateManager call — should use RenderSystem', severity: 'error' },
  { pat: /net\.minecraft\.init\.\w+/g,    msg: 'Remaining net.minecraft.init.* import', severity: 'error' },
  { pat: /EntityPlayer\b/g,              msg: 'EntityPlayer still present — should be Player/PlayerEntity', severity: 'error' },
  { pat: /IBlockState\b/g,               msg: 'IBlockState still present — should be BlockState', severity: 'error' },
  { pat: /MatrixStack\b/g,               msg: 'MatrixStack still present — should be PoseStack (Forge/MojMap)', severity: 'warn' },
  { pat: /ITextComponent\b/g,            msg: 'ITextComponent still present — should be Component', severity: 'error' },
  { pat: /TODO|FIXME|HACK/g,             msg: 'TODO/FIXME marker present — manual review needed', severity: 'info' },
  { pat: /\/\/ PORT:/g,                  msg: 'PORT comment — manual review needed', severity: 'info' },
  { pat: /func_\d+_\w+/g,               msg: 'Searge-style function name — may need remapping', severity: 'warn' },
  { pat: /field_\d+_\w+/g,              msg: 'Searge-style field name — may need remapping', severity: 'warn' },
  { pat: /method_\d+/g,                  msg: 'Intermediary method name — may need remapping', severity: 'warn' },
]

function validateCode(code, tgt) {
  const issues = []
  for (const rule of VALIDATION_RULES) {
    const matches = code.match(rule.pat)
    if (matches) {
      issues.push({
        note: rule.msg,
        count: matches.length,
        severity: rule.severity
      })
    }
  }
  // Check for unresolved generic TODOs from this porter
  const portComments = (code.match(/\/\/ PORT:/g) || []).length
  if (portComments > 0) issues.push({ note: `${portComments} manual PORT comment(s) need review`, severity: 'info', count: portComments })

  return issues
}

// ── Confidence Scoring ─────────────────────────────────────────────────────────
function scorePort(originalCode, portedCode, src, tgt) {
  // Base score
  let score = 50

  const path = getMigrationPath(src, tgt)
  if (path.length === 0) return originalCode === portedCode ? 100 : 50

  // Count how many rules could theoretically apply
  const totalRules = path.reduce((n, s) => n + s.rules.length, 0)

  // Count validation issues in ported code
  const issues = validateCode(portedCode, tgt)
  const errorCount = issues.filter(i => i.severity === 'error').length
  const warnCount = issues.filter(i => i.severity === 'warn').length

  // Score based on lack of errors
  score = Math.max(10, 90 - errorCount * 20 - warnCount * 5)

  // Bonus: if code changed at all
  if (originalCode !== portedCode) score = Math.min(score + 10, 95)

  // Penalty: if very short migration path and code didn't change much
  const changedLines = diffLines(originalCode, portedCode).filter(l => l.type !== 'same').length
  if (changedLines === 0 && totalRules > 3) score = Math.min(score, 40)

  return Math.round(score)
}

// ── Diff Engine ───────────────────────────────────────────────────────────────
function diffLines(a, b) {
  const aLines = a.split('\n')
  const bLines = b.split('\n')
  const result = []

  // Simple LCS-based diff
  const m = aLines.length, n = bLines.length
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--)
      dp[i][j] = aLines[i] === bLines[j] ? dp[i+1][j+1] + 1 : Math.max(dp[i+1][j], dp[i][j+1])

  let i = 0, j = 0
  while (i < m || j < n) {
    if (i < m && j < n && aLines[i] === bLines[j]) {
      result.push({ type: 'same', text: aLines[i], lineA: i+1, lineB: j+1 })
      i++; j++
    } else if (j < n && (i >= m || dp[i][j+1] >= dp[i+1][j])) {
      result.push({ type: 'add', text: bLines[j], lineB: j+1 })
      j++
    } else {
      result.push({ type: 'del', text: aLines[i], lineA: i+1 })
      i++
    }
  }
  return result
}

// ── Gradle Deps ────────────────────────────────────────────────────────────────
const GRADLE_DEPS = {
  '1.8.9':  { forge: '1.8.9-11.15.1.2318-1.8.9' },
  '1.12.2': { forge: '1.12.2-14.23.5.2860' },
  '1.16.5': { fabric: '0.42.0', forge: '1.16.5-36.2.39', yarn: '1.16.5+build.10', loader: '0.14.21', loom: '0.11.34' },
  '1.17.1': { fabric: '0.46.4', forge: '1.17.1-37.1.1', yarn: '1.17.1+build.65', loader: '0.14.21', loom: '0.11.34' },
  '1.18.2': { fabric: '0.77.0', forge: '1.18.2-40.2.0', yarn: '1.18.2+build.4', loader: '0.14.21', loom: '0.12.42' },
  '1.19.4': { fabric: '0.87.2', forge: '1.19.4-45.2.0', yarn: '1.19.4+build.2', loader: '0.14.21', loom: '1.1.2569' },
  '1.20':   { fabric: '0.82.0', yarn: '1.20+build.1', loader: '0.14.22', loom: '1.2.834' },
  '1.20.1': { fabric: '0.92.2', forge: '1.20.1-47.3.0', yarn: '1.20.1+build.10', loader: '0.15.11', loom: '1.3.948' },
  '1.20.4': { fabric: '0.97.8', neoforge: '20.4.237', yarn: '1.20.4+build.3', loader: '0.15.11', loom: '1.4.1' },
  '1.20.6': { fabric: '0.100.8', neoforge: '20.6.119', yarn: '1.20.6+build.1', loader: '0.15.11', loom: '1.6.5' },
  '1.21':   { fabric: '0.100.8', neoforge: '21.0.167', yarn: '1.21+build.9', loader: '0.16.5', loom: '1.7.1' },
  '1.21.1': { fabric: '0.102.0', neoforge: '21.1.78', yarn: '1.21.1+build.3', loader: '0.16.5', loom: '1.7.1' },
  '1.21.4': { fabric: '0.110.5', neoforge: '21.4.0', yarn: '1.21.4+build.8', loader: '0.16.9', loom: '1.9.2' },
  '1.21.8': { fabric: '0.119.0', neoforge: '21.8.0', yarn: '1.21.8+build.1', loader: '0.16.9', loom: '1.9.2' },
  '1.21.9':  { fabric: '0.121.0', neoforge: '21.9.0', yarn: '1.21.9+build.1', loader: '0.16.9', loom: '1.9.2' },
  '1.21.10': { fabric: '0.122.0', neoforge: '21.10.0', yarn: '1.21.10+build.1', loader: '0.17.0', loom: '1.10.0' },
  '1.21.11': { fabric: '0.123.0', neoforge: '21.11.0', yarn: '1.21.11+build.1', loader: '0.17.0', loom: '1.14.0' },
  '26.1':   { fabric: '0.125.0', neoforge: '26.1.0', loader: '0.17.1', loom: '1.14.0', java: 25, unobfuscated: true },
  '26.1.1': { fabric: '0.125.1', neoforge: '26.1.1', loader: '0.17.1', loom: '1.14.0', java: 25, unobfuscated: true },
  '26.1.2': { fabric: '0.125.2', neoforge: '26.1.2', loader: '0.17.1', loom: '1.14.0', java: 25, unobfuscated: true },
  '26.2':   { fabric: '0.126.0', neoforge: '26.2.0', loader: '0.17.2', loom: '1.14.0', java: 25, unobfuscated: true },
}

function detectVersion(content) {
  const verMatch26 = content.match(/(?:minecraft_version|mc_version)\s*=\s*['"]?(26\.\d+(?:\.\d+)?)['"]?/)
  if (verMatch26) return verMatch26[1]
  const mcMatch26 = content.match(/com\.mojang:minecraft:(26\.\d+(?:\.\d+)?)/)
  if (mcMatch26) return mcMatch26[1]
  const mcMatch = content.match(/minecraft\s+['"]com\.mojang:minecraft:([^'"]+)['"]/)
  if (mcMatch) return normalizeVersion(mcMatch[1])
  const mcVer2 = content.match(/minecraft_version\s*=\s*['"]?([0-9.]+)['"]?/)
  if (mcVer2) return normalizeVersion(mcVer2[1])
  const loomMatch = content.match(/id\s+['"]fabric-loom['"]\s+version\s+['"]([^'"]+)['"]/)
  if (loomMatch) {
    const v = loomMatch[1]
    if (v.startsWith('1.9')) return '1.21.4'
    if (v.startsWith('1.7')) return '1.21.1'
    if (v.startsWith('1.6')) return '1.20.6'
  }
  if (/CoreShaders/.test(content)) return '1.21.5'
  if (/GuiGraphics/.test(content)) return '1.20.1'
  if (/DataComponents\b/.test(content)) return '1.20.6'
  if (/RegistryKeys\b/.test(content)) return '1.21'
  if (/Identifier\.of\(/.test(content)) return '1.21'
  if (/net\.minecraft\.world\.level\.block/.test(content)) return '1.18.2'
  if (/net\.minecraft\.world\.item/.test(content)) return '1.18.2'
  if (/PoseStack/.test(content)) return '1.17.1'
  if (/MultiBufferSource/.test(content)) return '1.17.1'
  if (/Component\.literal/.test(content)) return '1.18.2'
  if (/ITextComponent/.test(content)) return '1.16.5'
  if (/MatrixStack/.test(content)) return '1.16.5'
  if (/IRenderTypeBuffer/.test(content)) return '1.16.5'
  if (/BlockRayTraceResult/.test(content)) return '1.16.5'
  if (/LivingEntity.*sendMessage/.test(content)) return '1.19.4'
  if (/EntityPlayerSP/.test(content)) return '1.12.2'
  if (/IBlockState/.test(content)) return '1.12.2'
  return null
}

function detectMappings(content) {
  if (/\bIdentifier\.of\(/.test(content) || /import net\.minecraft\.resources\.Identifier/.test(content)) return 'MojMap (26.1+ unobfuscated)'
  if (/net\.minecraft\.world\.level/.test(content)) return 'MojMap'
  if (/net\.minecraft\.registry\.RegistryKeys/.test(content)) return 'Yarn'
  if (/net\.fabricmc/.test(content)) return 'Yarn'
  if (/net\.minecraftforge/.test(content)) return 'Searge'
  if (/net\.neoforged/.test(content)) return 'NeoForge'
  if (/func_\d+_\w+/.test(content)) return 'Searge'
  if (/field_\d+_\w+/.test(content)) return 'Searge'
  if (/method_\d+/.test(content)) return 'Intermediary'
  if (/field_\d+/.test(content)) return 'Intermediary'
  if (/net\.minecraft\.client\.MinecraftClient/.test(content)) return 'Yarn'
  if (/net\.minecraft\.client\.Minecraft/.test(content)) return 'MojMap'
  return null
}

function is26x(ver) {
  return ver && ver.startsWith('26.')
}

function detectLoader(content) {
  if (/net\.neoforged\b.*26\./.test(content) || /neoforge.*26\./.test(content)) return 'NeoForge'
  if (/net\.fabricmc\.fabric\b/.test(content) || /FabricLoader/.test(content) || /fabric-loom/.test(content)) return 'Fabric'
  if (/net\.minecraftforge\b/.test(content) || /forge_version/.test(content)) return 'Forge'
  if (/net\.neoforged\b/.test(content) || /neoforge_version/.test(content)) return 'NeoForge'
  if (/@Mixin/.test(content) && !/net\.minecraftforge/.test(content)) return 'Fabric'
  return null
}

function normalizeVersion(v) {
  if (!v) return null
  if (VERSIONS.includes(v)) return v
  const parts = v.split('.')
  if (parts.length === 3) {
    const minor = `${parts[0]}.${parts[1]}`
    if (VERSIONS.includes(minor)) return minor
  }
  return v
}

function getMigrationPath(src, tgt) {
  const si = VERSIONS.indexOf(src)
  const ti = VERSIONS.indexOf(tgt)
  if (si < 0 || ti < 0 || si === ti) return []
  const forward = si < ti
  const steps = []
  for (const step of MIGRATION_STEPS) {
    const fromIdxs = step.from.map(v => VERSIONS.indexOf(v)).filter(i => i >= 0)
    const toIdxs = step.to.map(v => VERSIONS.indexOf(v)).filter(i => i >= 0)
    if (!fromIdxs.length || !toIdxs.length) continue
    const stepMin = Math.min(...fromIdxs)
    const stepMax = Math.max(...toIdxs)
    if (forward) {
      if (stepMax > si && stepMin < ti) steps.push({ ...step, reverse: false })
    }
  }
  return steps
}

function applyMappings(code, src, tgt) {
  const path = getMigrationPath(src, tgt)
  let result = code
  const changes = []

  // Multi-pass: apply up to 3 passes until stable
  for (let pass = 0; pass < 3; pass++) {
    let prev = result
    for (const step of path) {
      for (const rule of step.rules) {
        const before = result
        result = result.replace(rule.pat, rule.rep)
        if (result !== before) changes.push({ note: rule.note, pass: pass + 1 })
      }
    }
    if (result === prev) break // stable
  }

  // Apply mixin engine on top
  const mixinResult = applyMixinEngine(result, src, tgt)
  result = mixinResult.code
  mixinResult.changes.forEach(c => changes.push(c))

  return { code: result, changes }
}

function updateGradle(content, tgtVer, loader) {
  const deps = GRADLE_DEPS[tgtVer] || GRADLE_DEPS[Object.keys(GRADLE_DEPS).find(k => tgtVer.startsWith(k))]
  if (!deps) return content
  let r = content
  r = r.replace(/(minecraft\s+['"])com\.mojang:minecraft:[^'"]+(['"])/g, `$1com.mojang:minecraft:${tgtVer}$2`)
  if ((loader === 'Fabric' || loader === 'Fabric (Loom)') && deps.yarn) {
    r = r.replace(/(mappings\s+['"])[^'"]*yarn[^'"]*(['"])/g, `$1net.fabricmc:yarn:${deps.yarn}:v2$2`)
    if (deps.loader) r = r.replace(/(modImplementation\s+['"])net\.fabricmc:fabric-loader:[^'"]+(['"])/g, `$1net.fabricmc:fabric-loader:${deps.loader}$2`)
    if (deps.fabric) r = r.replace(/(modImplementation\s+['"])net\.fabricmc\.fabric-api:fabric-api:[^'"]+(['"])/g, `$1net.fabricmc.fabric-api:fabric-api:${deps.fabric}+${tgtVer}$2`)
    if (deps.loom) r = r.replace(/(id\s+['"]fabric-loom['"]\s+version\s+['"])[^'"]+(['"])/g, `$1${deps.loom}$2`)
  }
  if (loader === 'NeoForge' && deps.neoforge) {
    r = r.replace(/(id\s+['"]net\.neoforged\.neoforge['"]\s+version\s+['"])[^'"]+(['"])/g, `$1${deps.neoforge}$2`)
    r = r.replace(/(neoforge_version\s*=\s*)[\d.]+/g, `$1${deps.neoforge}`)
  }
  if (loader === 'Forge' && deps.forge) {
    r = r.replace(/(forge_version\s*=\s*)[^\n]+/g, `$1${deps.forge}`)
  }
  if (deps.java) {
    r = r.replace(/JavaVersion\.VERSION_\d+/g, `JavaVersion.VERSION_${deps.java}`)
    r = r.replace(/(jvmTarget\s*=\s*['"])\d+(['"])/g, `$1${deps.java}$2`)
    r = r.replace(/(sourceCompatibility\s*=\s*)\d+/g, `$1${deps.java}`)
    r = r.replace(/(targetCompatibility\s*=\s*)\d+/g, `$1${deps.java}`)
  }
  return r
}

function classifyFile(name, content) {
  const n = name.toLowerCase()
  if (/build\.gradle/.test(n) || /\.gradle$/.test(n)) return 'gradle'
  if (/\.toml$/.test(n)) return 'toml'
  if (/\.json$/.test(n)) return 'json'
  if (/\.properties$/.test(n)) return 'properties'
  if (/@mixin/i.test(content) || /mixin/i.test(n)) return 'mixin'
  if (/module|hack|feature/i.test(n) || /extends\s+Module/i.test(content) || /Category\./i.test(content)) return 'module'
  if (/render|hud|gui|screen|widget/i.test(n)) return 'render'
  if (/event/i.test(n) || /@Subscribe/i.test(content)) return 'event'
  if (/network|packet|handler/i.test(n)) return 'network'
  if (/command/i.test(n)) return 'command'
  if (/config/i.test(n)) return 'config'
  if (/util|helper|manager/i.test(n)) return 'util'
  return 'java'
}

if (typeof module !== 'undefined') {
  module.exports = { applyMappings, updateGradle, classifyFile, detectVersion, detectMappings, detectLoader, is26x, GRADLE_DEPS, VERSIONS, validateCode, scorePort, diffLines }
}
