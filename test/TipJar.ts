
import {
  time,
  loadFixture,
} from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { anyValue } from "@nomicfoundation/hardhat-chai-matchers/withArgs";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("TipJar", function () {
  // We define a fixture to reuse the same setup in every test.
  // We use loadFixture to run this setup once, snapshot that state,
  // and reset Hardhat Network to that snapshot in every test.
  async function deployTipJarFixture() {
    // Contracts are deployed using the first signer/account by default
    const [owner, otherAccount] = await ethers.getSigners();

    const TipJar = await ethers.getContractFactory("TipJar");
    const tipJar = await TipJar.deploy();

    return { tipJar, owner, otherAccount };
  }

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      const { tipJar, owner } = await loadFixture(deployTipJarFixture);

      expect(await tipJar.owner()).to.equal(owner.address);
    });
  });

  describe("Tipping", function () {
    it("Should allow tipping", async function () {
      const { tipJar, otherAccount } = await loadFixture(deployTipJarFixture);
      const tipAmount = ethers.parseEther("1.0");

      await expect(
        tipJar.connect(otherAccount).tip("Thanks for the content!", { value: tipAmount })
      ).to.changeEtherBalances(
        [otherAccount, tipJar],
        [-tipAmount, tipAmount]
      );
    });

    it("Should record a new tipper", async function () {
      const { tipJar, otherAccount } = await loadFixture(deployTipJarFixture);
      const tipAmount = ethers.parseEther("1.0");

      await tipJar.connect(otherAccount).tip("Thanks for the content!", { value: tipAmount });

      const tipper = await tipJar.tips(0);
      expect(tipper.sender).to.equal(otherAccount.address);
      expect(tipper.message).to.equal("Thanks for the content!");
      expect(tipper.amount).to.equal(tipAmount);
    });

    it("Should allow multiple tippers", async function () {
      const { tipJar, owner, otherAccount } = await loadFixture(
        deployTipJarFixture
      );
      const tipAmount1 = ethers.parseEther("1.0");
      const tipAmount2 = ethers.parseEther("2.0");

      await tipJar.connect(otherAccount).tip("Thanks for the content!", { value: tipAmount1 });
      await tipJar.connect(owner).tip("Thanks for the content!", { value: tipAmount2 });

      const tipper1 = await tipJar.tips(0);
      const tipper2 = await tipJar.tips(1);

      expect(tipper1.sender).to.equal(otherAccount.address);
      expect(tipper2.sender).to.equal(owner.address);
    });

    it("Should return all tips", async function () {
      const { tipJar, owner, otherAccount } = await loadFixture(
        deployTipJarFixture
      );
      const tipAmount1 = ethers.parseEther("1.0");
      const tipAmount2 = ethers.parseEther("2.0");

      await tipJar.connect(otherAccount).tip("Thanks for the content!", { value: tipAmount1 });
      await tipJar.connect(owner).tip("Thanks again!", { value: tipAmount2 });

      const allTips = await tipJar.getTips();

      expect(allTips.length).to.equal(2);
      expect(allTips[0].sender).to.equal(otherAccount.address);
      expect(allTips[1].sender).to.equal(owner.address);
    });
  });

  describe("Withdrawal", function () {
    it("Should allow the owner to withdraw", async function () {
      const { tipJar, owner } = await loadFixture(deployTipJarFixture);
      const tipAmount = ethers.parseEther("1.0");

      // First, send a tip
      await tipJar.connect(owner).tip("Thanks for the content!", { value: tipAmount });

      // Then, withdraw
      await expect(tipJar.withdraw()).to.changeEtherBalances(
        [owner, tipJar],
        [tipAmount, -tipAmount]
      );
    });

    it("Should not allow non-owners to withdraw", async function () {
      const { tipJar, otherAccount } = await loadFixture(deployTipJarFixture);

      await expect(
        tipJar.connect(otherAccount).withdraw()
      ).to.be.revertedWith("Not owner");
    });
  });
});
