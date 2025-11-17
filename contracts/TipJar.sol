


pragma solidity ^0.8.20;
//TipJar
contract TipJar{
    
    
    struct Tip{
        address sender;
        uint256 amount;
        string message;
        uint256 timestamp;
    }

    
Tip[] public tips;
address public owner;

event tipped(address indexed sender, uint256 amount, string message, uint256 timestamp);

constructor(){
    owner = msg.sender;
}

function tip(string memory _message) public payable{
    require(msg.value > 0, "Tip amount must be greater than zero");
   
   tips.push(Tip(msg.sender, msg.value, _message, block.timestamp));

   emit tipped(msg.sender, msg.value, _message, block.timestamp);
}

function getTips() public view returns (Tip[] memory) {
        return tips;
    }

function withdraw() public {
        require(msg.sender == owner, "Not owner");
        payable(owner).transfer(address(this).balance);
    }


}



