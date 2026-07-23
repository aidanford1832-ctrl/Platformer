import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
  player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  platforms!: Phaser.Physics.Arcade.StaticGroup;
  stars!: Phaser.Physics.Arcade.Group;
  score = 0;
  scoreText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'GameScene' });
  }

  preload() {
    // No external assets—generate textures in create()
  }

  create() {
    // World bounds (wider than the screen)
    const worldWidth = 1600;
    const worldHeight = 600;
    this.cameras.main.setBackgroundColor('#87CEEB');
    this.physics.world.setBounds(0, 0, worldWidth, worldHeight);
    this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);

    // Generate simple textures with graphics
    const gfx = this.add.graphics();
    gfx.fillStyle(0x654321, 1); // brown platform
    gfx.fillRect(0, 0, 200, 40);
    gfx.generateTexture('platform', 200, 40);

    gfx.clear();
    gfx.fillStyle(0xff0000, 1); // red player
    gfx.fillRect(0, 0, 32, 48);
    gfx.generateTexture('player', 32, 48);

    gfx.clear();
    gfx.fillStyle(0xffd700, 1); // gold star
    gfx.fillRect(0, 0, 20, 20);
    gfx.generateTexture('star', 20, 20);

    // Platforms group (static)
    this.platforms = this.physics.add.staticGroup();
    // Ground
    this.platforms.create(400, 580, 'platform').setScale(4, 1).refreshBody(); // wide ground
    // Additional platforms
    this.platforms.create(600, 450, 'platform').refreshBody();
    this.platforms.create(50, 350, 'platform').refreshBody();
    this.platforms.create(300, 250, 'platform').refreshBody();
    this.platforms.create(900, 350, 'platform').refreshBody();
    this.platforms.create(1200, 420, 'platform').refreshBody();
    this.platforms.create(1400, 300, 'platform').refreshBody();

    // Player
    this.player = this.physics.add.sprite(100, 450, 'player');
    this.player.setBounce(0.1);
    this.player.setCollideWorldBounds(true);

    // Collisions
    this.physics.add.collider(this.player, this.platforms);

    // Camera follow
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    // Stars (collectibles)
    this.stars = this.physics.add.group();
    const starPositions = [150, 350, 520, 680, 820, 980, 1130, 1260, 1480];
    starPositions.forEach((x, i) => {
      const s = this.stars.create(x, 0, 'star') as Phaser.Physics.Arcade.Image;
      s.setBounceY(Phaser.Math.FloatBetween(0.2, 0.8));
    });

    this.physics.add.collider(this.stars, this.platforms);
    this.physics.add.overlap(this.player, this.stars, this.collectStar, undefined, this);

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();

    // Score text (fixed to camera)
    this.scoreText = this.add.text(16, 16, 'Score: 0', { fontSize: '20px', color: '#000' }).setScrollFactor(0);
  }

  collectStar(player: Phaser.GameObjects.GameObject, star: Phaser.GameObjects.GameObject) {
    const s = star as Phaser.Physics.Arcade.Image;
    s.disableBody(true, true);
    this.score += 10;
    this.scoreText.setText('Score: ' + this.score);
  }

  update() {
    if (!this.player || !this.cursors) return;
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    const speed = 250;
    if (this.cursors.left?.isDown) {
      this.player.setVelocityX(-speed);
    } else if (this.cursors.right?.isDown) {
      this.player.setVelocityX(speed);
    } else {
      this.player.setVelocityX(0);
    }

    // Jump if touching down
    if ((this.cursors.up?.isDown || this.cursors.space?.isDown) && body.blocked.down) {
      this.player.setVelocityY(-450);
    }
  }
}
